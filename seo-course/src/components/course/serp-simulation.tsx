"use client";

import { motion } from "framer-motion";
import { Globe, Star, ChevronDown, Sparkles } from "lucide-react";

export function SerpSimulation() {
  return (
    <div className="max-w-2xl mx-auto">
      {/* Google search bar */}
      <div className="rounded-full border border-border bg-card px-5 py-3 mb-6 flex items-center gap-3 shadow-sm">
        <svg viewBox="0 0 24 24" className="h-5 w-5 shrink-0" fill="none">
          <circle cx="10.5" cy="10.5" r="7" className="stroke-muted-foreground" strokeWidth="2" />
          <path d="M16 16l5 5" className="stroke-muted-foreground" strokeWidth="2" strokeLinecap="round" />
        </svg>
        <span className="text-sm">how to improve website SEO in 2026</span>
      </div>

      {/* AI Overview */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="rounded-xl border border-primary/20 bg-primary/5 p-5 mb-5"
      >
        <div className="flex items-center gap-2 mb-3">
          <Sparkles className="h-4 w-4 text-primary" />
          <span className="text-xs font-semibold text-primary">AI Overview</span>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground mb-3">
          To improve your website&apos;s SEO in 2026, focus on these key areas: create comprehensive,
          experience-backed content aligned with search intent, optimize Core Web Vitals (LCP under 2.5s,
          INP under 200ms), build topical authority through content clusters, and implement structured
          data markup for rich results. AI tools can help with research and content drafting, but human
          expertise and original insights remain critical for E-E-A-T signals.
        </p>
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <Globe className="h-3 w-3" />
          <span>Sources: Google Search Central, Ahrefs, Moz</span>
          <ChevronDown className="h-3 w-3 ml-1" />
        </div>
      </motion.div>

      {/* Organic results */}
      <div className="space-y-5">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <SerpResult
            url="https://backlinko.com/seo-strategy"
            title="SEO Strategy for 2026: The Complete Guide (Proven Framework)"
            description="Learn the exact SEO strategy we used to grow organic traffic by 362%. Includes step-by-step keyword research, content optimization, and link building tactics updated for AI search."
            sitelinks={["Keyword Research", "On-Page SEO", "Link Building"]}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <SerpResult
            url="https://ahrefs.com/blog/seo-basics"
            title="SEO Basics: A Beginner&apos;s Guide to SEO Success"
            description="Everything you need to know about SEO in one place. From how search engines work to advanced strategies for ranking higher. Free tools and templates included."
            rating={4.8}
            ratingCount={2847}
          />
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <SerpResult
            url="https://moz.com/beginners-guide-to-seo"
            title="The Beginner&apos;s Guide to SEO - Moz"
            description="Moz's comprehensive guide to SEO covers everything from finding keywords to building links. Updated for 2026 with new chapters on AI search and E-E-A-T."
          />
        </motion.div>

        {/* People Also Ask */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="rounded-xl border border-border p-4"
        >
          <h3 className="text-sm font-semibold mb-3">People also ask</h3>
          <div className="space-y-0 divide-y divide-border">
            {[
              "Is SEO still worth it in 2026?",
              "How has AI changed SEO?",
              "What are the most important ranking factors?",
              "How long does SEO take to work?",
            ].map((q, i) => (
              <div key={i} className="flex items-center justify-between py-3">
                <span className="text-sm">{q}</span>
                <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

function SerpResult({
  url,
  title,
  description,
  sitelinks,
  rating,
  ratingCount,
}: {
  url: string;
  title: string;
  description: string;
  sitelinks?: string[];
  rating?: number;
  ratingCount?: number;
}) {
  return (
    <div className="group">
      <div className="flex items-center gap-2 mb-1">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-muted">
          <Globe className="h-3 w-3 text-muted-foreground" />
        </div>
        <div>
          <span className="text-xs text-muted-foreground">{url}</span>
        </div>
      </div>
      <h3 className="text-lg font-medium text-blue-600 dark:text-blue-400 group-hover:underline cursor-pointer mb-1">
        {title}
      </h3>
      {rating && (
        <div className="flex items-center gap-1 mb-1">
          <div className="flex">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star
                key={i}
                className={`h-3.5 w-3.5 ${i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"}`}
              />
            ))}
          </div>
          <span className="text-xs text-muted-foreground">
            {rating} ({ratingCount?.toLocaleString()} reviews)
          </span>
        </div>
      )}
      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
      {sitelinks && (
        <div className="flex flex-wrap gap-2 mt-2">
          {sitelinks.map((link, i) => (
            <span
              key={i}
              className="text-xs text-blue-600 dark:text-blue-400 hover:underline cursor-pointer bg-muted rounded px-2 py-1"
            >
              {link}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
