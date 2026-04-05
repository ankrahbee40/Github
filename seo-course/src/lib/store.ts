"use client";

// Simple localStorage-based state management for course progress
const STORAGE_KEY = "seo-course-progress";

export interface CourseProgress {
  completedLessons: string[];
  bookmarkedLessons: string[];
  quizScores: Record<string, number>;
  lastVisited: string | null;
}

const defaultProgress: CourseProgress = {
  completedLessons: [],
  bookmarkedLessons: [],
  quizScores: {},
  lastVisited: null,
};

export function getProgress(): CourseProgress {
  if (typeof window === "undefined") return defaultProgress;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : defaultProgress;
  } catch {
    return defaultProgress;
  }
}

export function saveProgress(progress: CourseProgress) {
  if (typeof window === "undefined") return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
}

export function toggleLessonComplete(lessonId: string) {
  const progress = getProgress();
  const idx = progress.completedLessons.indexOf(lessonId);
  if (idx >= 0) {
    progress.completedLessons.splice(idx, 1);
  } else {
    progress.completedLessons.push(lessonId);
  }
  saveProgress(progress);
  return progress;
}

export function toggleBookmark(lessonId: string) {
  const progress = getProgress();
  const idx = progress.bookmarkedLessons.indexOf(lessonId);
  if (idx >= 0) {
    progress.bookmarkedLessons.splice(idx, 1);
  } else {
    progress.bookmarkedLessons.push(lessonId);
  }
  saveProgress(progress);
  return progress;
}

export function saveQuizScore(lessonId: string, score: number) {
  const progress = getProgress();
  progress.quizScores[lessonId] = score;
  saveProgress(progress);
  return progress;
}

export function setLastVisited(lessonId: string) {
  const progress = getProgress();
  progress.lastVisited = lessonId;
  saveProgress(progress);
  return progress;
}
