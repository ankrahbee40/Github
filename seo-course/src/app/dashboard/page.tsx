"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  BookOpen,
  CheckCircle,
  Clock,
  BookmarkCheck,
  Trophy,
  ArrowRight,
  TrendingUp,
  Target,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { modules } from "@/data/course-data";
import { getProgress, type CourseProgress } from "@/lib/store";

export default function DashboardPage() {
  const [progress, setProgress] = useState<CourseProgress | null>(null);

  useEffect(() => {
    setProgress(getProgress());
  }, []);

  const totalLessons = modules.reduce((a, m) => a + m.lessons.length, 0);
  const completedLessons = progress?.completedLessons.length ?? 0;
  const overallProgress = totalLessons > 0 ? (completedLessons / totalLessons) * 100 : 0;
  const bookmarkedCount = progress?.bookmarkedLessons.length ?? 0;
  const quizzesTaken = Object.keys(progress?.quizScores ?? {}).length;
  const avgQuizScore =
    quizzesTaken > 0
      ? Math.round(
          Object.values(progress!.quizScores).reduce((a, b) => a + b, 0) / quizzesTaken
        )
      : 0;

  // Find continue lesson
  const continueLesson = progress?.lastVisited
    ? (() => {
        const [modId, ...slugParts] = progress.lastVisited.split("-");
        const slug = slugParts.join("-");
        const mod = modules.find((m) => m.id === parseInt(modId));
        if (mod) {
          const lesson = mod.lessons.find((l) => l.slug === slug);
          if (lesson) return { moduleId: parseInt(modId), lesson, moduleTitle: mod.title };
        }
        return null;
      })()
    : null;

  // Find bookmarked lessons details
  const bookmarkedDetails = (progress?.bookmarkedLessons ?? []).map((id) => {
    const [modId, ...slugParts] = id.split("-");
    const slug = slugParts.join("-");
    const mod = modules.find((m) => m.id === parseInt(modId));
    const lesson = mod?.lessons.find((l) => l.slug === slug);
    return { moduleId: parseInt(modId), lesson, moduleTitle: mod?.title ?? "" };
  }).filter((b) => b.lesson);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Your Dashboard</h1>
        <p className="text-muted-foreground">Track your progress across all modules and lessons.</p>
      </div>

      {/* Stats cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0 }}>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                  <CheckCircle className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{completedLessons}/{totalLessons}</p>
                  <p className="text-xs text-muted-foreground">Lessons Done</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500/10">
                  <TrendingUp className="h-5 w-5 text-emerald-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{Math.round(overallProgress)}%</p>
                  <p className="text-xs text-muted-foreground">Overall Progress</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-yellow-500/10">
                  <Trophy className="h-5 w-5 text-yellow-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{avgQuizScore > 0 ? `${avgQuizScore}%` : "—"}</p>
                  <p className="text-xs text-muted-foreground">Avg Quiz Score</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                  <BookmarkCheck className="h-5 w-5 text-blue-500" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{bookmarkedCount}</p>
                  <p className="text-xs text-muted-foreground">Bookmarks</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Overall progress bar */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Overall Course Progress</h3>
            <span className="text-sm text-muted-foreground">{completedLessons} of {totalLessons} lessons</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Continue learning */}
        <div className="lg:col-span-2 space-y-6">
          {continueLesson && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Target className="h-5 w-5 text-primary" />
                  Continue Learning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xs text-muted-foreground mb-1">{continueLesson.moduleTitle}</p>
                <h3 className="font-semibold mb-3">{continueLesson.lesson.title}</h3>
                <Link href={`/module/${continueLesson.moduleId}/${continueLesson.lesson.slug}`}>
                  <Button size="sm" className="gap-2">
                    Continue <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

          {/* Module progress */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookOpen className="h-5 w-5 text-primary" />
                Module Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {modules.map((mod) => {
                  const completed = mod.lessons.filter((l) =>
                    progress?.completedLessons.includes(`${mod.id}-${l.slug}`)
                  ).length;
                  const pct = mod.lessons.length > 0 ? (completed / mod.lessons.length) * 100 : 0;
                  const quizScore = progress?.quizScores[`${mod.id}-${mod.lessons[mod.lessons.length - 1]?.slug}`];

                  return (
                    <Link key={mod.id} href={`/modules#module-${mod.id}`}>
                      <div className="flex items-center gap-4 rounded-lg p-3 hover:bg-accent transition-colors">
                        <span className="text-2xl">{mod.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-sm font-medium truncate">{mod.title}</h4>
                            <span className="text-xs text-muted-foreground ml-2">
                              {completed}/{mod.lessons.length}
                            </span>
                          </div>
                          <Progress value={pct} className="h-1.5" />
                        </div>
                        {pct === 100 && (
                          <CheckCircle className="h-4 w-4 text-emerald-500 shrink-0" />
                        )}
                        {quizScore !== undefined && (
                          <Badge variant={quizScore >= 80 ? "success" : "secondary"} className="text-[10px] shrink-0">
                            Quiz: {quizScore}%
                          </Badge>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Bookmarks */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <BookmarkCheck className="h-5 w-5 text-blue-500" />
                Bookmarked Lessons
              </CardTitle>
            </CardHeader>
            <CardContent>
              {bookmarkedDetails.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  No bookmarks yet. Click the bookmark icon on any lesson to save it here.
                </p>
              ) : (
                <div className="space-y-2">
                  {bookmarkedDetails.map((b, i) => (
                    <Link key={i} href={`/module/${b.moduleId}/${b.lesson!.slug}`}>
                      <div className="rounded-lg p-2.5 text-sm hover:bg-accent transition-colors">
                        <p className="text-[10px] text-muted-foreground">{b.moduleTitle}</p>
                        <p className="font-medium">{b.lesson!.title}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick actions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/module/1/how-search-works" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <BookOpen className="h-3.5 w-3.5" /> Start from Beginning
                </Button>
              </Link>
              <Link href="/module/10/ai-content-tools" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <Clock className="h-3.5 w-3.5" /> Jump to AI Tools
                </Button>
              </Link>
              <Link href="/api/checklist" className="block">
                <Button variant="outline" size="sm" className="w-full justify-start gap-2">
                  <CheckCircle className="h-3.5 w-3.5" /> Download SEO Checklist
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
