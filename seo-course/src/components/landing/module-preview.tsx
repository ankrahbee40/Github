"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, Clock, BookOpen } from "lucide-react";
import { Badge } from "@/components/ui/badge";

const modulePreviewData = [
  { id: 1, icon: "🔍", title: "SEO Fundamentals in 2026", lessons: 3, duration: "30 min", tags: ["Beginner", "Core"] },
  { id: 2, icon: "⚡", title: "Old SEO vs Modern SEO", lessons: 3, duration: "28 min", tags: ["Comparison", "Strategy"] },
  { id: 3, icon: "🎯", title: "Keyword Research for Modern SEO", lessons: 4, duration: "42 min", tags: ["Research", "Tools"] },
  { id: 4, icon: "✍️", title: "Writing Content That Ranks", lessons: 4, duration: "38 min", tags: ["Content", "Writing"] },
  { id: 5, icon: "📄", title: "On-Page SEO Mastery", lessons: 4, duration: "38 min", tags: ["On-Page", "Technical"] },
  { id: 6, icon: "⚙️", title: "Technical SEO Made Practical", lessons: 4, duration: "44 min", tags: ["Technical", "Advanced"] },
  { id: 7, icon: "🏗️", title: "Schema Markup & Structured Data", lessons: 3, duration: "32 min", tags: ["Schema", "Rich Results"] },
  { id: 8, icon: "🔗", title: "Off-Page SEO & Authority Building", lessons: 4, duration: "40 min", tags: ["Links", "Authority"] },
  { id: 9, icon: "📍", title: "Local SEO Domination", lessons: 3, duration: "32 min", tags: ["Local", "Maps"] },
  { id: 10, icon: "🤖", title: "AI Tools & Workflows for SEO", lessons: 5, duration: "56 min", tags: ["AI", "Tools", "New"] },
  { id: 11, icon: "📈", title: "SEO Case Studies & Results", lessons: 3, duration: "34 min", tags: ["Case Studies", "Data"] },
];

export function ModulePreview() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <div className="text-center mb-12">
        <h2 className="text-3xl font-bold mb-4">11 Modules. Real Knowledge. Zero Fluff.</h2>
        <p className="text-muted-foreground max-w-xl mx-auto">
          Every module contains step-by-step lessons, real examples, actionable frameworks,
          and quizzes to test your knowledge. Built from insights by Google, Ahrefs, Moz, and top SEO practitioners.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {modulePreviewData.map((mod, i) => (
          <motion.div
            key={mod.id}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: i * 0.05 }}
          >
            <Link href={`/modules#module-${mod.id}`}>
              <div className="group rounded-xl border border-border bg-card p-5 hover:border-primary/30 hover:shadow-lg hover:shadow-primary/5 transition-all h-full">
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{mod.icon}</span>
                  <span className="text-xs text-muted-foreground font-medium">Module {mod.id}</span>
                </div>
                <h3 className="font-semibold mb-2 group-hover:text-primary transition-colors">
                  {mod.title}
                </h3>
                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3 w-3" />
                    {mod.lessons} lessons
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    {mod.duration}
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {mod.tags.map((tag) => (
                    <Badge key={tag} variant={tag === "New" ? "default" : "secondary"} className="text-[10px]">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </Link>
          </motion.div>
        ))}
      </div>

      <div className="text-center mt-10">
        <Link href="/modules">
          <button className="inline-flex items-center gap-2 text-primary hover:underline font-medium">
            View all modules with full lesson details
            <ArrowRight className="h-4 w-4" />
          </button>
        </Link>
      </div>
    </section>
  );
}
