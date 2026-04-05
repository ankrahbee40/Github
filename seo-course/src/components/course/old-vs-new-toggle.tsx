"use client";

import { useState } from "react";
import { motion } from "framer-motion";

interface ComparisonItem {
  category: string;
  old: { title: string; description: string; example?: string };
  new: { title: string; description: string; example?: string };
}

const comparisons: ComparisonItem[] = [
  {
    category: "Keyword Strategy",
    old: {
      title: "Keyword Stuffing",
      description:
        "Repeating exact-match keywords as many times as possible. Pages were written for bots, not humans. A page targeting 'best running shoes' would unnaturally repeat that phrase 20+ times.",
      example:
        '"Best running shoes are the best running shoes you can buy. Our best running shoes list has the best running shoes for every runner looking for best running shoes."',
    },
    new: {
      title: "Intent Matching",
      description:
        "Writing naturally while covering the topic comprehensively. Google's BERT and MUM models understand context, synonyms, and user intent. Focus on answering the searcher's real question.",
      example:
        '"Finding the right running shoe depends on your gait, terrain, and goals. Here\'s our tested lineup for road runners, trail enthusiasts, and beginners — based on 40+ hours of real-world testing."',
    },
  },
  {
    category: "Link Building",
    old: {
      title: "Link Farms & Directories",
      description:
        "Buying links from link farms, submitting to hundreds of low-quality directories, and doing reciprocal link exchanges. Quantity over quality was the mantra.",
      example: "Submit to 500 directories, buy 100 PBN links, exchange links with any site willing.",
    },
    new: {
      title: "Authority & Digital PR",
      description:
        "Earning links through original research, data studies, and genuine relationships. Focus on relevance and authority. One link from a trusted industry publication outweighs 100 spammy links.",
      example:
        "Publish original industry survey → Pitch to journalists → Earn coverage in TechCrunch, industry blogs, and niche publications naturally.",
    },
  },
  {
    category: "Content Approach",
    old: {
      title: "Content Volume",
      description:
        "Publishing hundreds of thin 300-500 word articles targeting every possible keyword variation. Often outsourced cheaply with no expertise or originality.",
      example: "Publish 10 articles/day at 400 words each, targeting slight keyword variations like 'buy shoes online' vs 'shoes buy online'.",
    },
    new: {
      title: "Topical Depth",
      description:
        "Creating comprehensive content clusters around core topics. One 3,000-word pillar page supported by 10-15 detailed subtopic articles, all internally linked. Quality and expertise over quantity.",
      example:
        "One pillar page: 'Complete Guide to Running Shoes' + supporting articles on pronation, shoe types, brand comparisons, care tips — all interlinked as a topic cluster.",
    },
  },
  {
    category: "Technical SEO",
    old: {
      title: "Desktop-First",
      description:
        "Sites built for desktop browsers, with mobile as an afterthought. Slow-loading pages with heavy images and Flash elements. Technical SEO meant stuffing keywords in meta tags.",
    },
    new: {
      title: "Mobile-First & Core Web Vitals",
      description:
        "Google indexes the mobile version first. Core Web Vitals (LCP, INP, CLS) are ranking factors. Sites must load fast, be interactive quickly, and maintain visual stability. Progressive enhancement is the standard.",
    },
  },
  {
    category: "Ranking Signals",
    old: {
      title: "PageRank & Keywords",
      description:
        "Rankings were primarily determined by keyword presence in title/meta/content and the number of backlinks. Gaming these two factors could get almost any page to rank.",
    },
    new: {
      title: "E-E-A-T & User Signals",
      description:
        "Google uses hundreds of signals including Experience, Expertise, Authoritativeness, Trustworthiness (E-E-A-T), user engagement metrics, brand signals, topical authority, and AI-powered understanding of content quality.",
    },
  },
];

export function OldVsNewToggle() {
  const [activeView, setActiveView] = useState<"old" | "new">("new");
  const [activeCategory, setActiveCategory] = useState(0);

  const item = comparisons[activeCategory];
  const data = activeView === "old" ? item.old : item.new;

  return (
    <div className="space-y-6">
      {/* Toggle */}
      <div className="flex items-center justify-center">
        <div className="relative flex rounded-full bg-muted p-1">
          <button
            onClick={() => setActiveView("old")}
            className={`relative z-10 rounded-full px-6 py-2 text-sm font-medium transition-colors ${
              activeView === "old" ? "text-white" : "text-muted-foreground"
            }`}
          >
            Old SEO (2010-2020)
          </button>
          <button
            onClick={() => setActiveView("new")}
            className={`relative z-10 rounded-full px-6 py-2 text-sm font-medium transition-colors ${
              activeView === "new" ? "text-white" : "text-muted-foreground"
            }`}
          >
            Modern SEO (2024-2026)
          </button>
          <motion.div
            className={`absolute top-1 bottom-1 rounded-full ${
              activeView === "old" ? "bg-red-500" : "bg-emerald-500"
            }`}
            layout
            style={{
              left: activeView === "old" ? "4px" : "50%",
              right: activeView === "old" ? "50%" : "4px",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          />
        </div>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap justify-center gap-2">
        {comparisons.map((c, i) => (
          <button
            key={i}
            onClick={() => setActiveCategory(i)}
            className={`rounded-full px-4 py-1.5 text-xs font-medium transition-colors ${
              activeCategory === i
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:text-foreground"
            }`}
          >
            {c.category}
          </button>
        ))}
      </div>

      {/* Content */}
      <motion.div
        key={`${activeView}-${activeCategory}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className={`rounded-xl border-2 p-6 ${
          activeView === "old"
            ? "border-red-500/30 bg-red-500/5"
            : "border-emerald-500/30 bg-emerald-500/5"
        }`}
      >
        <div className="flex items-center gap-2 mb-3">
          <span
            className={`inline-block h-3 w-3 rounded-full ${
              activeView === "old" ? "bg-red-500" : "bg-emerald-500"
            }`}
          />
          <h3 className="text-lg font-bold">{data.title}</h3>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-4">{data.description}</p>
        {data.example && (
          <div className="rounded-lg bg-muted/50 p-4">
            <p className="text-xs font-medium text-muted-foreground mb-1">Example:</p>
            <p className="text-sm italic">&quot;{data.example}&quot;</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
