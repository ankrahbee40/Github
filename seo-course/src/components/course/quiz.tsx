"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle, XCircle, RotateCcw, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface QuizQuestion {
  question: string;
  options: string[];
  correct: number;
  explanation: string;
}

interface QuizProps {
  questions: QuizQuestion[];
  moduleId: number;
  onComplete?: (score: number) => void;
}

export function Quiz({ questions, onComplete }: QuizProps) {
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showResult, setShowResult] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [answers, setAnswers] = useState<(number | null)[]>(new Array(questions.length).fill(null));

  const question = questions[current];

  function handleSelect(idx: number) {
    if (showResult) return;
    setSelected(idx);
  }

  function handleSubmit() {
    if (selected === null) return;
    setShowResult(true);
    const newAnswers = [...answers];
    newAnswers[current] = selected;
    setAnswers(newAnswers);
    if (selected === question.correct) {
      setScore((s) => s + 1);
    }
  }

  function handleNext() {
    if (current < questions.length - 1) {
      setCurrent((c) => c + 1);
      setSelected(null);
      setShowResult(false);
    } else {
      setFinished(true);
      const finalScore = Math.round(((score + (selected === question.correct ? 1 : 0)) / questions.length) * 100);
      onComplete?.(finalScore);
    }
  }

  function handleReset() {
    setCurrent(0);
    setSelected(null);
    setShowResult(false);
    setScore(0);
    setFinished(false);
    setAnswers(new Array(questions.length).fill(null));
  }

  if (finished) {
    const finalScore = Math.round((score / questions.length) * 100);
    return (
      <Card className="p-8 text-center">
        <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Trophy className="h-16 w-16 mx-auto mb-4 text-yellow-500" />
          <h3 className="text-2xl font-bold mb-2">Quiz Complete!</h3>
          <p className="text-4xl font-bold gradient-text mb-2">{finalScore}%</p>
          <p className="text-muted-foreground mb-6">
            You got {score} out of {questions.length} questions correct.
          </p>
          {finalScore >= 80 ? (
            <p className="text-emerald-500 font-medium mb-6">Excellent work! You&apos;ve mastered this module.</p>
          ) : finalScore >= 60 ? (
            <p className="text-yellow-500 font-medium mb-6">Good job! Review the lessons to improve further.</p>
          ) : (
            <p className="text-red-500 font-medium mb-6">Keep studying! Re-read the lessons and try again.</p>
          )}
          <Button onClick={handleReset} variant="outline">
            <RotateCcw className="h-4 w-4 mr-2" /> Retake Quiz
          </Button>
        </motion.div>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center justify-between mb-6">
        <span className="text-sm text-muted-foreground">
          Question {current + 1} of {questions.length}
        </span>
        <span className="text-sm font-medium">Score: {score}/{current}</span>
      </div>

      <div className="h-1 bg-secondary rounded-full mb-6">
        <div
          className="h-full bg-primary rounded-full transition-all duration-300"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={current}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
        >
          <h4 className="text-lg font-semibold mb-4">{question.question}</h4>

          <div className="space-y-3 mb-6">
            {question.options.map((option, idx) => {
              let optionClass = "border border-border hover:border-primary/50 cursor-pointer";
              if (showResult) {
                if (idx === question.correct) {
                  optionClass = "border-2 border-emerald-500 bg-emerald-50 dark:bg-emerald-900/20";
                } else if (idx === selected && idx !== question.correct) {
                  optionClass = "border-2 border-red-500 bg-red-50 dark:bg-red-900/20";
                } else {
                  optionClass = "border border-border opacity-50";
                }
              } else if (idx === selected) {
                optionClass = "border-2 border-primary bg-primary/5";
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleSelect(idx)}
                  className={`w-full text-left rounded-lg p-4 transition-all ${optionClass}`}
                  disabled={showResult}
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-current text-xs font-medium">
                      {String.fromCharCode(65 + idx)}
                    </span>
                    <span className="text-sm">{option}</span>
                    {showResult && idx === question.correct && (
                      <CheckCircle className="h-5 w-5 ml-auto text-emerald-500 shrink-0" />
                    )}
                    {showResult && idx === selected && idx !== question.correct && (
                      <XCircle className="h-5 w-5 ml-auto text-red-500 shrink-0" />
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {showResult && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg bg-muted p-4 mb-4"
            >
              <p className="text-sm font-medium mb-1">
                {selected === question.correct ? "✓ Correct!" : "✗ Incorrect"}
              </p>
              <p className="text-sm text-muted-foreground">{question.explanation}</p>
            </motion.div>
          )}

          <div className="flex justify-end">
            {!showResult ? (
              <Button onClick={handleSubmit} disabled={selected === null}>
                Submit Answer
              </Button>
            ) : (
              <Button onClick={handleNext}>
                {current < questions.length - 1 ? "Next Question" : "See Results"}
              </Button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}
