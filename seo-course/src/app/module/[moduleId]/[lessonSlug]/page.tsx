"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  BookmarkPlus,
  BookmarkCheck,
  CheckCircle,
  Circle,
  Clock,
  ArrowLeft,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Quiz } from "@/components/course/quiz";
import { CaseStudyChart } from "@/components/course/case-study-chart";
import { OldVsNewToggle } from "@/components/course/old-vs-new-toggle";
import { modules } from "@/data/course-data";
import {
  getProgress,
  toggleLessonComplete,
  toggleBookmark,
  saveQuizScore,
  setLastVisited,
  type CourseProgress,
} from "@/lib/store";

export default function LessonPage(props: { params: Promise<{ moduleId: string; lessonSlug: string }> }) {
  const params = use(props.params);
  const moduleId = parseInt(params.moduleId);
  const lessonSlug = params.lessonSlug;

  const [progress, setProgress] = useState<CourseProgress | null>(null);

  const mod = modules.find((m) => m.id === moduleId);
  const lessonIndex = mod?.lessons.findIndex((l) => l.slug === lessonSlug) ?? -1;
  const lesson = mod?.lessons[lessonIndex];

  const lessonId = `${moduleId}-${lessonSlug}`;
  const isComplete = progress?.completedLessons.includes(lessonId) ?? false;
  const isBookmarked = progress?.bookmarkedLessons.includes(lessonId) ?? false;

  // Navigation
  const prevLesson = mod && lessonIndex > 0 ? mod.lessons[lessonIndex - 1] : null;
  const nextLesson = mod && lessonIndex < (mod.lessons.length - 1) ? mod.lessons[lessonIndex + 1] : null;

  // Next module first lesson
  const nextModule = modules.find((m) => m.id === moduleId + 1);
  const isLastLessonInModule = mod && lessonIndex === mod.lessons.length - 1;

  useEffect(() => {
    setProgress(getProgress());
    setLastVisited(lessonId);
  }, [lessonId]);

  if (!mod || !lesson) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Lesson Not Found</h1>
        <p className="text-muted-foreground mb-6">This lesson doesn&apos;t exist or has been moved.</p>
        <Link href="/modules">
          <Button variant="outline">
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to Modules
          </Button>
        </Link>
      </div>
    );
  }

  function handleToggleComplete() {
    const updated = toggleLessonComplete(lessonId);
    setProgress({ ...updated });
  }

  function handleToggleBookmark() {
    const updated = toggleBookmark(lessonId);
    setProgress({ ...updated });
  }

  function handleQuizComplete(score: number) {
    const updated = saveQuizScore(lessonId, score);
    setProgress({ ...updated });
  }

  // Determine which special components to show
  const showOldVsNew = moduleId === 2;
  const showChart = moduleId === 11;
  const chartType = lessonSlug === "case-study-saas"
    ? "saas-traffic"
    : lessonSlug === "case-study-local"
    ? "local-business"
    : lessonSlug === "case-study-ecommerce"
    ? "ecommerce"
    : null;

  const showChecklist = lessonSlug === "seo-landscape-overview" || lessonSlug === "technical-audit";

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link href="/modules" className="hover:text-foreground transition-colors">
          Modules
        </Link>
        <ChevronRight className="h-3 w-3" />
        <Link href={`/modules#module-${moduleId}`} className="hover:text-foreground transition-colors">
          {mod.icon} Module {moduleId}
        </Link>
        <ChevronRight className="h-3 w-3" />
        <span className="text-foreground font-medium truncate">{lesson.title}</span>
      </div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
        {/* Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <Badge variant="secondary" className="mb-3">
              Module {moduleId} — Lesson {lessonIndex + 1} of {mod.lessons.length}
            </Badge>
            <h1 className="text-3xl font-bold mb-2">{lesson.title}</h1>
            <div className="flex items-center gap-3 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" />
                {lesson.duration} read
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleToggleBookmark}
              className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title={isBookmarked ? "Remove bookmark" : "Bookmark lesson"}
            >
              {isBookmarked ? (
                <BookmarkCheck className="h-5 w-5 text-primary" />
              ) : (
                <BookmarkPlus className="h-5 w-5" />
              )}
            </button>
            <button
              onClick={handleToggleComplete}
              className="rounded-lg p-2 text-muted-foreground hover:bg-accent hover:text-foreground transition-colors"
              title={isComplete ? "Mark as incomplete" : "Mark as complete"}
            >
              {isComplete ? (
                <CheckCircle className="h-5 w-5 text-emerald-500" />
              ) : (
                <Circle className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Lesson sidebar navigation */}
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0">
            <div className="sticky top-20 rounded-xl border border-border bg-card p-4">
              <h3 className="font-semibold text-sm mb-3">{mod.title}</h3>
              <nav className="space-y-1">
                {mod.lessons.map((l, idx) => {
                  const lId = `${moduleId}-${l.slug}`;
                  const complete = progress?.completedLessons.includes(lId);
                  const active = l.slug === lessonSlug;
                  return (
                    <Link
                      key={l.slug}
                      href={`/module/${moduleId}/${l.slug}`}
                      className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs transition-colors ${
                        active
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-accent hover:text-foreground"
                      }`}
                    >
                      {complete ? (
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                      ) : (
                        <span className="flex h-3.5 w-3.5 items-center justify-center rounded-full border border-current text-[9px] shrink-0">
                          {idx + 1}
                        </span>
                      )}
                      <span className="truncate">{l.title}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>
          </aside>

          {/* Main content */}
          <article className="flex-1 min-w-0">
            {/* Lesson content */}
            <div
              className="prose-custom"
              dangerouslySetInnerHTML={{ __html: lesson.content }}
            />

            {/* Special components */}
            {showOldVsNew && (
              <div className="mt-10 mb-10">
                <h2 className="text-xl font-bold mb-4">Interactive: Old vs New SEO</h2>
                <OldVsNewToggle />
              </div>
            )}

            {showChart && chartType && (
              <div className="mt-10 mb-10 rounded-xl border border-border bg-card p-6">
                <CaseStudyChart type={chartType} />
              </div>
            )}

            {showChecklist && (
              <div className="mt-8 rounded-xl border border-primary/20 bg-primary/5 p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold">Download SEO Checklist</h3>
                  <Link href="/api/checklist">
                    <Button size="sm" variant="outline" className="gap-2">
                      <Download className="h-3.5 w-3.5" />
                      Download
                    </Button>
                  </Link>
                </div>
                <p className="text-sm text-muted-foreground">
                  Get our complete SEO audit checklist with 50+ items covering technical SEO, on-page optimization,
                  content quality, and link building.
                </p>
              </div>
            )}

            {/* Mark complete CTA */}
            <div className="mt-10 rounded-xl border border-border bg-card p-6 text-center">
              <h3 className="font-semibold mb-2">
                {isComplete ? "Lesson Completed!" : "Finished reading?"}
              </h3>
              <p className="text-sm text-muted-foreground mb-4">
                {isComplete
                  ? "Great job! Move on to the next lesson or review this one anytime."
                  : "Mark this lesson as complete to track your progress."}
              </p>
              <Button
                onClick={handleToggleComplete}
                variant={isComplete ? "outline" : "default"}
                className="gap-2"
              >
                {isComplete ? (
                  <>
                    <CheckCircle className="h-4 w-4" /> Completed
                  </>
                ) : (
                  <>
                    <Circle className="h-4 w-4" /> Mark as Complete
                  </>
                )}
              </Button>
            </div>

            {/* Quiz section (show on last lesson of module) */}
            {isLastLessonInModule && mod.quiz.length > 0 && (
              <div className="mt-10">
                <h2 className="text-2xl font-bold mb-2">Module {moduleId} Quiz</h2>
                <p className="text-muted-foreground mb-6">
                  Test your understanding of {mod.title}. You need 80% to pass.
                </p>
                <Quiz questions={mod.quiz} moduleId={moduleId} onComplete={handleQuizComplete} />
              </div>
            )}

            {/* Navigation */}
            <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
              {prevLesson ? (
                <Link href={`/module/${moduleId}/${prevLesson.slug}`}>
                  <Button variant="ghost" className="gap-2">
                    <ChevronLeft className="h-4 w-4" />
                    {prevLesson.title}
                  </Button>
                </Link>
              ) : (
                <div />
              )}
              {nextLesson ? (
                <Link href={`/module/${moduleId}/${nextLesson.slug}`}>
                  <Button variant="ghost" className="gap-2">
                    {nextLesson.title}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : nextModule ? (
                <Link href={`/module/${nextModule.id}/${nextModule.lessons[0].slug}`}>
                  <Button className="gap-2">
                    Next: Module {nextModule.id}
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              ) : (
                <Link href="/dashboard">
                  <Button className="gap-2">
                    View Dashboard
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </Link>
              )}
            </div>
          </article>
        </div>
      </motion.div>
    </div>
  );
}
