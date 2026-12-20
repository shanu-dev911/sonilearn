"use client";

import { useMemo, useState } from "react";
import {
  BookOpen,
  CheckCircle2,
  MinusCircle,
  RotateCcw,
  Target,
  Trophy,
  XCircle,
} from "lucide-react";
import RichQuestionText from "@/components/RichQuestionText";

export interface ReviewQuestionItem {
  id: string;
  question: string;
  questionEn?: string;
  questionHi?: string;
  optionsEn?: string[];
  optionsHi?: string[];
  answer: string;
  topic?: string;
  explanationEn?: string;
  explanationHi?: string;
  year?: string | number;
  shift?: string;
}

interface TestResultAnalysisProps {
  title: string;
  subtitle: string;
  questions: ReviewQuestionItem[];
  answers: string[];
  score: number;
  accent?: "blue" | "indigo";
  negativeMark?: number;
  primaryButtonLabel: string;
  onPrimaryAction: () => void;
  secondaryButtonLabel?: string;
  onSecondaryAction?: () => void;
  onWeakPractice?: () => void;
}

type ReviewFilter = "all" | "wrong" | "correct" | "skipped";

export default function TestResultAnalysis({
  title,
  subtitle,
  questions,
  answers,
  score,
  accent = "blue",
  negativeMark = 0,
  primaryButtonLabel,
  onPrimaryAction,
  secondaryButtonLabel = "Leaderboard",
  onSecondaryAction,
  onWeakPractice,
}: TestResultAnalysisProps) {
  const [filter, setFilter] = useState<ReviewFilter>("wrong");

  const stats = useMemo(() => {
    let correct = 0;
    let wrong = 0;
    let skipped = 0;

    questions.forEach((q, idx) => {
      const selected = (answers[idx] || "").trim();
      if (!selected) {
        skipped += 1;
      } else if (selected === q.answer) {
        correct += 1;
      } else {
        wrong += 1;
      }
    });

    const attempted = correct + wrong;
    const accuracy = attempted > 0 ? Math.round((correct / attempted) * 100) : 0;
    const netScore = negativeMark > 0 ? Number((correct - wrong * negativeMark).toFixed(2)) : score;

    return { correct, wrong, skipped, attempted, accuracy, netScore };
  }, [questions, answers, negativeMark, score]);

  const reviewItems = useMemo(() => {
    return questions
      .map((q, idx) => {
        const selected = (answers[idx] || "").trim();
        const status: Exclude<ReviewFilter, "all"> = !selected
          ? "skipped"
          : selected === q.answer
            ? "correct"
            : "wrong";
        return { q, idx, selected, status };
      })
      .filter((item) => filter === "all" || item.status === filter);
  }, [questions, answers, filter]);

  const accentText = accent === "indigo" ? "text-indigo-600" : "text-blue-600";
  const accentBg = accent === "indigo" ? "bg-indigo-600" : "bg-blue-600";
  const accentSoftBg = accent === "indigo" ? "bg-indigo-50 text-indigo-600" : "bg-blue-50 text-blue-600";

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20 px-4 py-6 antialiased text-slate-900">
      <div className="mx-auto max-w-3xl space-y-6">
        {/* SUMMARY CARD */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/40">
          <div className="flex flex-col items-center text-center">
            <div className={`mb-4 flex h-14 w-14 items-center justify-center rounded-2xl shadow-sm ${accentSoftBg}`}>
              <Trophy size={26} />
            </div>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              {title}
            </h1>
            <p className="mt-1 text-xs sm:text-sm font-medium text-slate-500">
              {subtitle}
            </p>
          </div>

          {/* SCORE HERO */}
          <div className="mt-6 rounded-2xl border border-slate-100 bg-slate-50 p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="text-center sm:text-left">
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Final Score
              </span>
              <div className="mt-1 flex items-baseline justify-center sm:justify-start gap-1.5">
                <span className={`text-4xl font-black tracking-tight ${accentText}`}>
                  {stats.netScore}
                </span>
                <span className="text-sm font-bold text-slate-400">/ {questions.length}</span>
              </div>
              {negativeMark > 0 && (
                <p className="mt-1 text-[11px] font-semibold text-slate-500">
                  Negative marking: -{negativeMark} per wrong answer
                </p>
              )}
            </div>

            <div className="grid grid-cols-4 gap-2 sm:gap-3">
              <div className="rounded-xl bg-white border border-emerald-100 px-3 py-2.5 text-center">
                <span className="block text-[9px] font-black uppercase text-emerald-600">Right</span>
                <span className="block text-base font-black text-emerald-700">{stats.correct}</span>
              </div>
              <div className="rounded-xl bg-white border border-rose-100 px-3 py-2.5 text-center">
                <span className="block text-[9px] font-black uppercase text-rose-600">Wrong</span>
                <span className="block text-base font-black text-rose-700">{stats.wrong}</span>
              </div>
              <div className="rounded-xl bg-white border border-slate-200 px-3 py-2.5 text-center">
                <span className="block text-[9px] font-black uppercase text-slate-500">Skipped</span>
                <span className="block text-base font-black text-slate-700">{stats.skipped}</span>
              </div>
              <div className="rounded-xl bg-white border border-blue-100 px-3 py-2.5 text-center">
                <span className="block text-[9px] font-black uppercase text-blue-600">Accuracy</span>
                <span className="block text-base font-black text-blue-700">{stats.accuracy}%</span>
              </div>
            </div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <button
              type="button"
              onClick={onPrimaryAction}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-4 text-xs font-black uppercase tracking-wider text-slate-700 transition hover:bg-slate-200"
            >
              <RotateCcw size={14} /> {primaryButtonLabel}
            </button>
            {onWeakPractice && stats.wrong > 0 && (
              <button
                type="button"
                onClick={onWeakPractice}
                className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 text-xs font-black uppercase tracking-wider text-white transition hover:bg-rose-700 shadow-sm"
              >
                <Target size={14} /> Revise Mistakes
              </button>
            )}
            <button
              type="button"
              onClick={onSecondaryAction ?? (() => { window.location.href = "/leaderboard"; })}
              className="flex h-11 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 text-xs font-black uppercase tracking-wider text-white transition hover:bg-slate-800 shadow-sm"
            >
              <Trophy size={14} /> {secondaryButtonLabel}
            </button>
          </div>
        </section>

        {/* SOLUTION REVIEW SECTION */}
        <section className="rounded-3xl border border-slate-200/80 bg-white p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-base sm:text-lg font-black text-slate-900">
                Detailed Solutions &amp; Answer Key
              </h2>
              <p className="text-xs font-medium text-slate-500">
                Har sawal ka sahi jawab aur explanation dekho — yahi se score badhta hai.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {([
                { key: "wrong", label: `Wrong (${stats.wrong})` },
                { key: "correct", label: `Right (${stats.correct})` },
                { key: "skipped", label: `Skipped (${stats.skipped})` },
                { key: "all", label: `All (${questions.length})` },
              ] as const).map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setFilter(tab.key)}
                  className={`rounded-xl px-3 py-1.5 text-[11px] font-bold transition ${
                    filter === tab.key
                      ? `${accentBg} text-white shadow-sm`
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            {reviewItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50 py-10 px-4 text-center">
                <p className="text-sm font-bold text-slate-700">
                  Is category me koi question nahi hai.
                </p>
                {filter !== "all" && (
                  <button
                    type="button"
                    onClick={() => setFilter("all")}
                    className={`mt-2 text-xs font-black underline ${accentText}`}
                  >
                    Saare questions dekho
                  </button>
                )}
              </div>
            ) : (
              reviewItems.map(({ q, idx, selected, status }) => {
                const statusBadge =
                  status === "correct"
                    ? { icon: CheckCircle2, label: "Correct", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" }
                    : status === "wrong"
                      ? { icon: XCircle, label: "Wrong", cls: "bg-rose-50 text-rose-700 border-rose-200" }
                      : { icon: MinusCircle, label: "Skipped", cls: "bg-slate-100 text-slate-600 border-slate-200" };
                const StatusIcon = statusBadge.icon;

                return (
                  <article
                    key={`${q.id}-${idx}`}
                    className="rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-white border border-slate-200 px-2.5 py-1 text-[10px] font-black text-slate-700">
                          Q{idx + 1}
                        </span>
                        {q.topic && (
                          <span className="rounded-lg bg-indigo-50 px-2 py-1 text-[10px] font-bold text-indigo-700">
                            {q.topic}
                          </span>
                        )}
                      </div>
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[10px] font-black ${statusBadge.cls}`}>
                        <StatusIcon size={12} /> {statusBadge.label}
                      </span>
                    </div>

                    <div>
                      <p className="text-sm font-bold text-slate-900 leading-relaxed">
                        <RichQuestionText text={q.questionEn || q.question} />
                      </p>
                      {q.questionHi && (
                        <p className="mt-1 text-sm font-medium text-slate-600 leading-relaxed font-hindi">
                          <RichQuestionText text={q.questionHi} />
                        </p>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3">
                        <span className="block text-[9px] font-black uppercase tracking-wider text-emerald-700">
                          Correct Answer
                        </span>
                        <span className="mt-0.5 block font-bold text-emerald-900 break-words">
                          {q.answer}
                        </span>
                      </div>
                      <div
                        className={`rounded-xl border p-3 ${
                          status === "correct"
                            ? "border-emerald-200 bg-emerald-50/40"
                            : status === "wrong"
                              ? "border-rose-200 bg-rose-50/70"
                              : "border-slate-200 bg-white"
                        }`}
                      >
                        <span
                          className={`block text-[9px] font-black uppercase tracking-wider ${
                            status === "correct"
                              ? "text-emerald-700"
                              : status === "wrong"
                                ? "text-rose-700"
                                : "text-slate-500"
                          }`}
                        >
                          Your Answer
                        </span>
                        <span
                          className={`mt-0.5 block font-bold break-words ${
                            status === "correct"
                              ? "text-emerald-900"
                              : status === "wrong"
                                ? "text-rose-900"
                                : "text-slate-500"
                          }`}
                        >
                          {selected || "Skipped"}
                        </span>
                      </div>
                    </div>

                    {(q.explanationEn || q.explanationHi) ? (
                      <div className="rounded-xl border border-blue-100 bg-blue-50/70 p-3.5">
                        <div className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-wider text-blue-700 mb-1">
                          <BookOpen size={12} /> Explanation / Solution
                        </div>
                        {q.explanationEn && (
                          <p className="text-xs font-medium text-slate-800 leading-relaxed">
                            {q.explanationEn}
                          </p>
                        )}
                        {q.explanationHi && (
                          <p className="mt-1.5 text-xs font-medium text-slate-700 leading-relaxed font-hindi">
                            {q.explanationHi}
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-[11px] font-medium text-slate-400">
                        Tip: Yeh question aapke Weak Practice list me save ho gaya hai (agar galat ya skipped hai).
                      </p>
                    )}
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
