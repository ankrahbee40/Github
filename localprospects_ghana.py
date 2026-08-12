#!/usr/bin/env python3
"""Run LocalProspects searches for a set of keywords across Ghana's major cities.

Workflow per (keyword, city):
    1. resolve the city to a location_code via /v1/locations
    2. POST /v1/search to start a job
    3. poll /v1/job/:id every 5s until status == "completed"
    4. download /v1/job/:id/results as JSON and as CSV

Usage:
    export LOCALPROSPECTS_API_KEY=lp_...

    # 1. see which location_code each city resolves to, no credits spent
    python3 localprospects_ghana.py --resolve-only

    # 2. exercise the whole pipeline against the fake-data demo endpoints
    python3 localprospects_ghana.py --demo

    # 3. the real run
    python3 localprospects_ghana.py

    # narrow it down
    python3 localprospects_ghana.py --cities Accra,Kumasi --keywords dentists
    python3 localprospects_ghana.py --depth 100 --csv-format instantly

Output lands in ./localprospects_out/ as one JSON + one CSV per job, plus a
combined all_leads.csv and a run_summary.json.
"""

from __future__ import annotations

import argparse
import csv
import io
import json
import os
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

BASE = "https://localprospects.ai/api/v1"

# Regional capitals plus the largest metros. Accra suburbs that sit inside the
# Greater Accra search radius (Ashaiman, Madina, Teshie) are left out on purpose
# -- they mostly return the same businesses as Accra and burn credits twice.
CITIES = [
    "Accra",
    "Kumasi",
    "Tamale",
    "Takoradi",
    "Tema",
    "Cape Coast",
    "Sunyani",
    "Koforidua",
    "Ho",
    "Techiman",
    "Obuasi",
    "Wa",
    "Bolgatanga",
]

# Depth is reserved up front but only found businesses are charged, so a high
# depth on a thin market costs almost nothing. The two big metros get more room.
DEPTH_BY_CITY = {"Accra": 500, "Kumasi": 300}

KEYWORDS = ["dentists", "solar companies", "hotels"]

POLL_SECONDS = 5
POLL_TIMEOUT_SECONDS = 45 * 60


class ApiError(RuntimeError):
    pass


def request(method, path, api_key, params=None, body=None, raw=False, retries=3):
    """Call the API. Returns parsed JSON, or raw text when raw=True."""
    url = f"{BASE}{path}"
    if params:
        url += "?" + urllib.parse.urlencode(params)

    data = json.dumps(body).encode() if body is not None else None
    headers = {"Accept": "*/*"}
    if api_key:
        headers["x-api-key"] = api_key
    if data:
        headers["Content-Type"] = "application/json"

    last_err = None
    for attempt in range(retries):
        req = urllib.request.Request(url, data=data, headers=headers, method=method)
        try:
            with urllib.request.urlopen(req, timeout=120) as resp:
                text = resp.read().decode("utf-8", "replace")
            return text if raw else (json.loads(text) if text.strip() else {})
        except urllib.error.HTTPError as e:
            detail = e.read().decode("utf-8", "replace")[:500]
            # 4xx is our fault -- retrying will not change the answer.
            if 400 <= e.code < 500 and e.code != 429:
                raise ApiError(f"{method} {url} -> HTTP {e.code}: {detail}") from None
            last_err = ApiError(f"{method} {url} -> HTTP {e.code}: {detail}")
        except (urllib.error.URLError, TimeoutError, json.JSONDecodeError) as e:
            last_err = ApiError(f"{method} {url} -> {e}")
        if attempt < retries - 1:
            time.sleep(2 ** attempt * 2)
    raise last_err


def unwrap(payload, *keys):
    """Pull a list or value out of a response without assuming the envelope."""
    if isinstance(payload, list):
        return payload
    if not isinstance(payload, dict):
        return None
    for key in keys:
        if key in payload and payload[key] is not None:
            return payload[key]
    inner = payload.get("data")
    if isinstance(inner, (list, dict)):
        return unwrap(inner, *keys) if isinstance(inner, dict) else inner
    return None


def pick(item, *keys):
    for key in keys:
        val = item.get(key)
        if val not in (None, ""):
            return val
    return None


def score_location(item, city):
    """Rank a fuzzy-search hit: prefer Ghana, prefer an exact city-name match."""
    name = str(pick(item, "location_name", "name", "display_name", "full_name") or "")
    country = str(pick(item, "country_iso_code", "country_code", "country") or "")
    lowered = name.lower()
    score = 0
    if "ghana" in lowered or country.upper() in ("GH", "GHA", "GHANA"):
        score += 100
    if lowered.startswith(city.lower()):
        score += 20
    if city.lower() in lowered:
        score += 10
    if str(pick(item, "location_type", "type") or "").lower() in ("city", "municipality"):
        score += 5
    return score


def resolve_location(city, api_key, demo):
    prefix = "/demo" if demo else ""
    payload = request("GET", f"{prefix}/locations", api_key, params={"q": f"{city}, Ghana"})
    hits = unwrap(payload, "locations", "results", "items") or []
    if not hits:
        payload = request("GET", f"{prefix}/locations", api_key, params={"q": city})
        hits = unwrap(payload, "locations", "results", "items") or []
    hits = [h for h in hits if isinstance(h, dict)]
    if not hits:
        return None

    best = max(hits, key=lambda h: score_location(h, city))
    code = pick(best, "location_code", "code", "id")
    if code is None:
        return None
    return {
        "city": city,
        "location_code": code,
        "matched_name": pick(best, "location_name", "name", "display_name", "full_name"),
        "in_ghana": score_location(best, city) >= 100,
    }


def start_search(keyword, location_code, depth, api_key, demo):
    prefix = "/demo" if demo else ""
    payload = request(
        "POST",
        f"{prefix}/search",
        api_key,
        body={"keyword": keyword, "location_code": location_code, "depth": depth},
    )
    job_id = unwrap(payload, "job_id", "id", "jobId")
    if isinstance(job_id, dict):
        job_id = pick(job_id, "job_id", "id")
    if not job_id:
        raise ApiError(f"no job_id in search response: {json.dumps(payload)[:300]}")
    return job_id


def poll_job(job_id, api_key, demo, label):
    prefix = "/demo" if demo else ""
    deadline = time.time() + POLL_TIMEOUT_SECONDS
    last = None
    while time.time() < deadline:
        payload = request("GET", f"{prefix}/job/{job_id}", api_key)
        body = payload.get("data") if isinstance(payload.get("data"), dict) else payload
        status = str(pick(body, "status", "state") or "unknown").lower()
        if status != last:
            print(f"    [{label}] {status}", flush=True)
            last = status
        if status == "completed":
            return body
        if status in ("failed", "error", "cancelled", "canceled"):
            raise ApiError(f"job {job_id} ended as {status}: {json.dumps(body)[:300]}")
        time.sleep(POLL_SECONDS)
    raise ApiError(f"job {job_id} still {last} after {POLL_TIMEOUT_SECONDS}s")


def fetch_results(job_id, api_key, demo, csv_format, filters):
    prefix = "/demo" if demo else ""
    js = request("GET", f"{prefix}/job/{job_id}/results", api_key, params=dict(filters))
    csv_params = dict(filters)
    csv_params["format"] = csv_format
    text = request("GET", f"{prefix}/job/{job_id}/results", api_key, params=csv_params, raw=True)
    return js, text


def leads_from(payload):
    rows = unwrap(payload, "results", "businesses", "leads", "items")
    return rows if isinstance(rows, list) else []


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--keywords", default=",".join(KEYWORDS), help="comma-separated")
    ap.add_argument("--cities", default=",".join(CITIES), help="comma-separated")
    ap.add_argument("--depth", type=int, choices=[100, 300, 500, 700],
                    help="override the per-city depth for every search")
    ap.add_argument("--csv-format", default="advanced",
                    choices=["simple", "advanced", "ghl", "instantly", "1cw"])
    ap.add_argument("--out", default="localprospects_out")
    ap.add_argument("--resolve-only", action="store_true",
                    help="resolve location codes and stop -- spends no credits")
    ap.add_argument("--demo", action="store_true",
                    help="hit /v1/demo/* -- fake data, no auth, no credits")
    ap.add_argument("--has-email", action="store_true", help="only keep leads with an email")
    ap.add_argument("--has-phone", action="store_true", help="only keep leads with a phone")
    ap.add_argument("--has-website", action="store_true", help="only keep leads with a website")
    args = ap.parse_args()

    api_key = os.environ.get("LOCALPROSPECTS_API_KEY", "")
    if not api_key and not args.demo:
        sys.exit("set LOCALPROSPECTS_API_KEY (starts with lp_), or pass --demo")

    keywords = [k.strip() for k in args.keywords.split(",") if k.strip()]
    cities = [c.strip() for c in args.cities.split(",") if c.strip()]
    filters = {}
    if args.has_email:
        filters["has_email"] = "true"
    if args.has_phone:
        filters["has_phone"] = "true"
    if args.has_website:
        filters["has_website"] = "true"

    print(f"resolving {len(cities)} cities...", flush=True)
    resolved, unresolved = [], []
    for city in cities:
        try:
            hit = resolve_location(city, api_key, args.demo)
        except ApiError as e:
            print(f"  {city}: lookup failed -- {e}", flush=True)
            unresolved.append(city)
            continue
        if not hit:
            print(f"  {city}: no match", flush=True)
            unresolved.append(city)
            continue
        flag = "" if hit["in_ghana"] else "   <-- CHECK: may not be in Ghana"
        print(f"  {city}: {hit['location_code']}  ({hit['matched_name']}){flag}", flush=True)
        resolved.append(hit)

    if args.resolve_only:
        print("\n--resolve-only, stopping before any search.")
        return 0
    if not resolved:
        sys.exit("no cities resolved, nothing to search")

    planned = len(resolved) * len(keywords)
    reserve = sum(args.depth or DEPTH_BY_CITY.get(h["city"], 300) for h in resolved) * len(keywords)
    print(f"\n{planned} searches, up to ~{reserve} credits reserved "
          f"(only businesses actually found are charged)\n", flush=True)

    os.makedirs(args.out, exist_ok=True)
    summary, combined, header = [], [], None

    for keyword in keywords:
        for hit in resolved:
            city, code = hit["city"], hit["location_code"]
            depth = args.depth or DEPTH_BY_CITY.get(city, 300)
            slug = f"{keyword}_{city}".lower().replace(" ", "-").replace("/", "-")
            label = f"{keyword} / {city}"
            record = {"keyword": keyword, "city": city, "location_code": code, "depth": depth}
            print(f"  {label} (depth {depth})", flush=True)
            try:
                job_id = start_search(keyword, code, depth, api_key, args.demo)
                record["job_id"] = job_id
                poll_job(job_id, api_key, args.demo, label)
                js, csv_text = fetch_results(job_id, api_key, args.demo, args.csv_format, filters)

                with open(os.path.join(args.out, f"{slug}.json"), "w") as f:
                    json.dump(js, f, indent=2)
                with open(os.path.join(args.out, f"{slug}.csv"), "w") as f:
                    f.write(csv_text)

                rows = list(csv.reader(io.StringIO(csv_text)))
                if rows:
                    if header is None:
                        header = rows[0] + ["keyword", "city"]
                    for row in rows[1:]:
                        combined.append(row + [keyword, city])

                record["leads"] = len(leads_from(js)) or max(len(rows) - 1, 0)
                record["status"] = "completed"
                print(f"    -> {record['leads']} leads", flush=True)
            except ApiError as e:
                record["status"] = "failed"
                record["error"] = str(e)
                print(f"    !! {e}", flush=True)
            summary.append(record)

    if combined and header:
        with open(os.path.join(args.out, "all_leads.csv"), "w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(header)
            writer.writerows(combined)

    with open(os.path.join(args.out, "run_summary.json"), "w") as f:
        json.dump(summary, f, indent=2)

    ok = [r for r in summary if r["status"] == "completed"]
    total = sum(r.get("leads", 0) for r in ok)
    print(f"\n{len(ok)}/{len(summary)} searches completed, {total} leads -> {args.out}/")
    for r in summary:
        if r["status"] != "completed":
            print(f"  failed: {r['keyword']} / {r['city']} -- {r.get('error', '')[:160]}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
