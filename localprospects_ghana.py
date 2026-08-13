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

    # rebuild the workbook from a finished run, no API calls, no credits
    python3 localprospects_ghana.py --to-excel localprospects_out

Output lands in ./localprospects_out/ as one JSON + one CSV per job, plus a
combined all_leads.csv, a run_summary.json, and ghana_leads.xlsx -- a workbook
with a Summary tab, an All Leads tab, and one tab per keyword. The workbook
needs openpyxl (pip install openpyxl); without it the CSVs are still written.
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


# --------------------------------------------------------------------------
# Excel export
# --------------------------------------------------------------------------

COLUMNS = [
    ("Keyword", 18), ("City", 14), ("Business Name", 34), ("Owner Name", 22),
    ("Email", 30), ("Phone", 18), ("Phone Type", 12), ("Mobile Phone", 18),
    ("Website", 32), ("Address", 40), ("Rating", 8), ("Reviews", 9),
    ("All Emails", 40), ("All Phones", 30), ("Facebook", 30), ("Instagram", 30),
    ("LinkedIn", 30), ("GBP URL", 32), ("Google CID", 22), ("Meta Description", 50),
]


def dig(obj, *path):
    """Walk nested dicts, tolerating a missing level."""
    cur = obj
    for key in path:
        if not isinstance(cur, dict):
            return None
        cur = cur.get(key)
    return cur


def join_list(value, *keys):
    """Flatten a list of strings, or of dicts, into one cell."""
    if not isinstance(value, list):
        return value if isinstance(value, str) else None
    parts = []
    for item in value:
        if isinstance(item, str):
            parts.append(item)
        elif isinstance(item, dict):
            text = pick(item, *keys)
            extra = pick(item, "carrier", "phone_type", "type")
            if text:
                parts.append(f"{text} ({extra})" if extra else str(text))
    return ", ".join(dict.fromkeys(str(p) for p in parts)) or None


def social(lead, network):
    socials = dig(lead, "web", "socials") or lead.get("socials")
    if isinstance(socials, dict):
        return pick(socials, network)
    if isinstance(socials, list):
        for url in socials:
            if isinstance(url, str) and network in url.lower():
                return url
    return None


def scalar(value):
    """openpyxl only accepts scalars -- stringify anything structured."""
    if value is None or isinstance(value, (str, int, float, bool)):
        return value
    if isinstance(value, list):
        return ", ".join(str(v) for v in value if v not in (None, ""))
    return json.dumps(value, ensure_ascii=False)[:2000]


def flatten_lead(lead, keyword, city):
    """Map one enriched business onto COLUMNS. Unknown keys simply stay blank."""
    contact = lead.get("contact") if isinstance(lead.get("contact"), dict) else {}
    all_phones = contact.get("all_phones") or lead.get("all_phones")

    mobile = None
    if isinstance(all_phones, list):
        for item in all_phones:
            if isinstance(item, dict) and "mobile" in str(
                pick(item, "phone_type", "type") or ""
            ).lower():
                mobile = pick(item, "phone", "number", "value")
                break
    if not mobile and "mobile" in str(lead.get("phone_type") or "").lower():
        mobile = lead.get("phone")

    return [scalar(v) for v in (
        keyword,
        city,
        pick(lead, "business_name", "name", "title", "company_name"),
        pick(lead, "owner_name", "owner") or dig(lead, "owner", "name"),
        pick(lead, "email", "best_email"),
        pick(lead, "phone", "best_phone"),
        pick(lead, "phone_type"),
        mobile,
        pick(lead, "website", "domain", "url", "site"),
        pick(lead, "address", "full_address", "formatted_address", "street_address"),
        pick(lead, "rating") or dig(lead, "reputation", "rating"),
        pick(lead, "reviews", "review_count") or dig(lead, "reputation", "reviews"),
        join_list(contact.get("all_emails") or lead.get("all_emails"), "email", "value", "address"),
        join_list(all_phones, "phone", "number", "value"),
        social(lead, "facebook"),
        social(lead, "instagram"),
        social(lead, "linkedin"),
        pick(lead, "gbp_url", "google_business_url"),
        pick(lead, "google_cid", "cid"),
        dig(lead, "web", "meta_description") or lead.get("meta_description"),
    )]


def sheet_title(name):
    """Excel caps titles at 31 chars and bans []:*?/\\ ."""
    for ch in "[]:*?/\\":
        name = name.replace(ch, "-")
    return name[:31] or "Sheet"


def build_workbook(rows, summary, path):
    """Write All Leads + one sheet per keyword + a formula-driven Summary."""
    if not rows:
        print("  no leads to write, skipping workbook", flush=True)
        return None
    try:
        from openpyxl import Workbook
        from openpyxl.styles import Alignment, Font, PatternFill
        from openpyxl.utils import get_column_letter
    except ImportError:
        print("  openpyxl not installed -- run: pip install openpyxl "
              "(CSV output is unaffected)", flush=True)
        return None

    body = Font(name="Arial", size=10)
    head_font = Font(name="Arial", size=10, bold=True, color="FFFFFF")
    head_fill = PatternFill("solid", start_color="1F4E79")
    title_font = Font(name="Arial", size=12, bold=True)

    wb = Workbook()

    def add_table(title, data_rows):
        ws = wb.create_sheet(sheet_title(title))
        ws.append([c[0] for c in COLUMNS])
        for cell in ws[1]:
            cell.font, cell.fill = head_font, head_fill
            cell.alignment = Alignment(vertical="center")
        for row in data_rows:
            ws.append(row)
        for idx, (_, width) in enumerate(COLUMNS, start=1):
            ws.column_dimensions[get_column_letter(idx)].width = width
        for row in ws.iter_rows(min_row=2):
            for cell in row:
                cell.font = body
        ws.freeze_panes = "C2"
        ws.auto_filter.ref = f"A1:{get_column_letter(len(COLUMNS))}{max(ws.max_row, 1)}"
        ws.sheet_view.showGridLines = False
        return ws

    keywords, cities = [], []
    for row in rows:
        if row[0] not in keywords:
            keywords.append(row[0])
        if row[1] not in cities:
            cities.append(row[1])

    add_table("All Leads", rows)
    for keyword in keywords:
        add_table(keyword.title(), [r for r in rows if r[0] == keyword])

    # Summary counts reference All Leads so the grid recalculates if rows change.
    ws = wb.active
    ws.title = "Summary"
    ws.sheet_view.showGridLines = False
    ws["A1"] = "LocalProspects - Ghana lead search"
    ws["A1"].font = title_font
    ws["A2"] = f"Generated {time.strftime('%Y-%m-%d %H:%M')} | source: localprospects.ai API"
    ws["A2"].font = Font(name="Arial", size=9, italic=True)

    ws["A4"] = "Leads by keyword and city"
    ws["A4"].font = Font(name="Arial", size=10, bold=True)

    header_row = 5
    ws.cell(row=header_row, column=1, value="Keyword")
    for col, city in enumerate(cities, start=2):
        ws.cell(row=header_row, column=col, value=city)
    total_col = len(cities) + 2
    ws.cell(row=header_row, column=total_col, value="Total")
    for cell in ws[header_row]:
        if cell.value is not None:
            cell.font, cell.fill = head_font, head_fill
            cell.alignment = Alignment(horizontal="center", wrap_text=True)

    last = len(rows) + 1  # All Leads data ends here (row 1 is its header)
    for i, keyword in enumerate(keywords):
        r = header_row + 1 + i
        ws.cell(row=r, column=1, value=keyword).font = body
        for col, city in enumerate(cities, start=2):
            cell = ws.cell(row=r, column=col)
            cell.value = (f"=COUNTIFS('All Leads'!$A$2:$A${last},$A{r},"
                          f"'All Leads'!$B$2:$B${last},{get_column_letter(col)}${header_row})")
            cell.font = body
        end = get_column_letter(total_col - 1)
        tot = ws.cell(row=r, column=total_col, value=f"=SUM(B{r}:{end}{r})")
        tot.font = Font(name="Arial", size=10, bold=True)

    total_row = header_row + 1 + len(keywords)
    ws.cell(row=total_row, column=1, value="Total").font = Font(name="Arial", size=10, bold=True)
    for col in range(2, total_col + 1):
        letter = get_column_letter(col)
        cell = ws.cell(row=total_row, column=col,
                       value=f"=SUM({letter}{header_row + 1}:{letter}{total_row - 1})")
        cell.font = Font(name="Arial", size=10, bold=True)

    stats_row = total_row + 2
    ws.cell(row=stats_row, column=1, value="Contactability").font = Font(
        name="Arial", size=10, bold=True)
    metrics = [
        ("Total leads", f"=COUNTA('All Leads'!$C$2:$C${last})"),
        ("With email", f"=COUNTIF('All Leads'!$E$2:$E${last},\"?*\")"),
        ("With phone", f"=COUNTIF('All Leads'!$F$2:$F${last},\"?*\")"),
        ("With mobile phone", f"=COUNTIF('All Leads'!$H$2:$H${last},\"?*\")"),
        ("With website", f"=COUNTIF('All Leads'!$I$2:$I${last},\"?*\")"),
    ]
    for i, (label, formula) in enumerate(metrics):
        r = stats_row + 1 + i
        ws.cell(row=r, column=1, value=label).font = body
        ws.cell(row=r, column=2, value=formula).font = body

    if summary:
        note_row = stats_row + len(metrics) + 3
        ws.cell(row=note_row, column=1, value="Searches run").font = Font(
            name="Arial", size=10, bold=True)
        for cell_i, title in enumerate(["Keyword", "City", "Location code", "Depth",
                                        "Status", "Job ID"], start=1):
            c = ws.cell(row=note_row + 1, column=cell_i, value=title)
            c.font, c.fill = head_font, head_fill
        for i, rec in enumerate(summary):
            r = note_row + 2 + i
            for cell_i, key in enumerate(
                    ["keyword", "city", "location_code", "depth", "status", "job_id"], start=1):
                ws.cell(row=r, column=cell_i, value=rec.get(key, "")).font = body

    ws.column_dimensions["A"].width = 24
    for col in range(2, max(total_col, 7) + 1):
        ws.column_dimensions[get_column_letter(col)].width = 15
    ws.freeze_panes = f"A{header_row + 1}"

    wb.save(path)
    return path


def excel_from_dir(out_dir, path):
    """Rebuild the workbook from JSON already on disk -- no API calls."""
    summary_path = os.path.join(out_dir, "run_summary.json")
    summary = []
    if os.path.exists(summary_path):
        with open(summary_path) as f:
            summary = json.load(f)

    rows = []
    for name in sorted(os.listdir(out_dir)):
        if not name.endswith(".json") or name == "run_summary.json":
            continue
        stem = name[:-5]
        keyword, _, city = stem.partition("_")
        keyword, city = keyword.replace("-", " "), city.replace("-", " ")
        for rec in summary:
            slug = f"{rec['keyword']}_{rec['city']}".lower().replace(" ", "-").replace("/", "-")
            if slug == stem:
                keyword, city = rec["keyword"], rec["city"]
                break
        with open(os.path.join(out_dir, name)) as f:
            payload = json.load(f)
        rows.extend(flatten_lead(lead, keyword, city) for lead in leads_from(payload))
    return build_workbook(rows, summary, path)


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
    ap.add_argument("--xlsx", default="ghana_leads.xlsx", help="workbook filename")
    ap.add_argument("--to-excel", metavar="DIR",
                    help="rebuild the workbook from a previous run's JSON and exit")
    ap.add_argument("--has-email", action="store_true", help="only keep leads with an email")
    ap.add_argument("--has-phone", action="store_true", help="only keep leads with a phone")
    ap.add_argument("--has-website", action="store_true", help="only keep leads with a website")
    args = ap.parse_args()

    if args.to_excel:
        if not os.path.isdir(args.to_excel):
            sys.exit(f"no such directory: {args.to_excel}")
        dest = os.path.join(args.to_excel, args.xlsx)
        written = excel_from_dir(args.to_excel, dest)
        print(f"wrote {written}" if written else "workbook not written")
        return 0 if written else 1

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
    summary, combined, header, xl_rows = [], [], None, []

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

                leads = leads_from(js)
                xl_rows.extend(flatten_lead(lead, keyword, city) for lead in leads)
                record["leads"] = len(leads) or max(len(rows) - 1, 0)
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

    workbook = None
    if xl_rows:
        workbook = build_workbook(xl_rows, summary, os.path.join(args.out, args.xlsx))

    ok = [r for r in summary if r["status"] == "completed"]
    total = sum(r.get("leads", 0) for r in ok)
    print(f"\n{len(ok)}/{len(summary)} searches completed, {total} leads -> {args.out}/")
    if workbook:
        print(f"workbook: {workbook}")
    for r in summary:
        if r["status"] != "completed":
            print(f"  failed: {r['keyword']} / {r['city']} -- {r.get('error', '')[:160]}")
    return 0


if __name__ == "__main__":
    try:
        sys.exit(main())
    except KeyboardInterrupt:
        sys.exit(130)
