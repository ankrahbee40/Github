"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, BookOpen, CheckCircle, ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { modules } from "@/data/course-data";
import { useEffect, useState } from "react";
import { getProgress, type CourseProgress } from "@/lib/store";

export default function ModulesPage() {
  const [progress, setProgress] = useState<CourseProgress | null>(null);

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-10">
        <h1 className="text-3xl font-bold mb-3">Course Modules</h1>
        <p className="text-muted-foreground">
          11 modules covering everything from SEO fundamentals to AI-powered strategies.
          Each module includes lessons, real examples, and a knowledge quiz.
        </p>
      </div>

      <div className="space-y-6">
        {modules.map((mod, i) => {
          const completedCount = progress
            ? mod.lessons.filter((l) =>
                progress.completedLessons.includes(`${mod.id}-${l.slug}`)
              ).length
            : 0;
          const totalLessons = mod.lessons.length;
          const progressPct = totalLessons > 0 ? (completedCount / totalLessons) * 100 : 0;
          const totalDuration = mod.lessons.reduce((acc, l) => {
            const m = parseInt(l.duration);
            return acc + (isNaN(m) ? 0 : m);
          }, 0);

          return (
            <motion.div
              key={mod.id}
              id={`module-${mod.id}`}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.03 }}
              className="rounded-xl border border-border bg-card overflow-hidden hover:border-primary/20 transition-colors"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{mod.icon}</span>
                    <div>
                      <p className="text-xs text-muted-foreground font-medium mb-1">Module {mod.id}</p>
                      <h2 className="text-xl font-bold">{mod.title}</h2>
                    </div>
                  </div>
                  {progressPct === 100 && (
                    <Badge variant="success">
                      <CheckCircle className="h-3 w-3 mr-1" /> Complete
                    </Badge>
                  )}
                </div>

                <p className="text-sm text-muted-foreground mb-4">{mod.description}</p>

                <div className="flex items-center gap-4 text-xs text-muted-foreground mb-4">
                  <span className="flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" />
                    {totalLessons} lessons
                  </span>
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" />
                    {totalDuration} min
                  </span>
                  {progressPct > 0 && progressPct < 100 && (
                    <span className="text-primary font-medium">{Math.round(progressPct)}% complete</span>
                  )}
                </div>

                {progressPct > 0 && (
                  <Progress value={progressPct} className="mb-4 h-1.5" />
                )}

                <div className="space-y-1">
                  {mod.lessons.map((lesson) => {
                    const isComplete = progress?.completedLessons.includes(`${mod.id}-${lesson.slug}`);
                    return (
                      <Link
                        key={lesson.slug}
                        href={`/module/${mod.id}/${lesson.slug}`}
                        className="flex items-center justify-between rounded-lg px-3 py-2.5 text-sm hover:bg-accent transition-colors group"
                      >
                        <div className="flex items-center gap-3">
                          {isComplete ? (
                            <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                          ) : (
                            <div className="h-4 w-4 rounded-full border-2 border-muted-foreground/30 shrink-0" />
                          )}
                          <span className={isComplete ? "text-muted-foreground" : ""}>{lesson.title}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">{lesson.duration}</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                        </div>
                      </Link>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
