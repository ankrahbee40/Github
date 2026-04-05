"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function CTASection() {
  const features = [
    "11 comprehensive modules with 40+ lessons",
    "Real content from Google, Ahrefs, Moz, and Backlinko",
    "AI-powered SEO workflows and tool integrations",
    "Interactive quizzes to test your knowledge",
    "Progress tracking and bookmarking",
    "Downloadable SEO checklist",
  ];

  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-background via-primary/5 to-background" />
      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="rounded-2xl border border-primary/20 bg-card p-8 sm:p-12 text-center"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-4">
            Ready to Master <span className="gradient-text">Modern SEO</span>?
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            Everything you need to rank in 2026 — from fundamentals to AI-powered advanced strategies.
            Start from Module 1 or jump to any topic.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-lg mx-auto mb-8 text-left">
            {features.map((feature, i) => (
              <div key={i} className="flex items-start gap-2">
                <CheckCircle className="h-4 w-4 text-emerald-500 mt-0.5 shrink-0" />
                <span className="text-sm text-muted-foreground">{feature}</span>
              </div>
            ))}
          </div>

          <Link href="/module/1/how-search-works">
            <Button size="lg" className="gap-2">
              Start Module 1 Now
              <ArrowRight className="h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
