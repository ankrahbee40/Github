"use client";

import { motion } from "framer-motion";
import { SerpSimulation } from "@/components/course/serp-simulation";

export function SerpSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">This Is What Search Looks Like Now</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          AI Overviews, People Also Ask, rich snippets, knowledge panels — the SERP of 2026
          is fundamentally different from what it was even two years ago.
        </p>
      </div>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="rounded-2xl border border-border bg-card p-6 sm:p-10 shadow-xl"
      >
        <SerpSimulation />
      </motion.div>
    </section>
  );
}
