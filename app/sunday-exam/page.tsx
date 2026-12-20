"use client";

export const dynamic = "force-dynamic";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { onAuthStateChanged } from "firebase/auth";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "@/lib/firebase-client";
import { cleanOptionText, cleanOptionTranslation } from "@/lib/question-options";
import { formatTimer } from "@/lib/timer-config";
import TestResultAnalysis, { ReviewQuestionItem } from "@/components/TestResultAnalysis";
import RichQuestionText from "@/components/RichQuestionText";
import {
  canonicalSubjectName,
  dedupeByQuestionText,
  expandExamFilters,
  isQualityQuestion,
} from "@/lib/question-quality";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flag,
  ShieldCheck,
  Timer,
  Trophy,
} from "lucide-react";

interface SundayQuestion extends ReviewQuestionItem {
  options: string[];
}

const MAX_QUESTIONS = 40;
const EXAM_DURATION_SECONDS = 40 * 60; // 40 minutes
const NEGATIVE_MARK = 0.25;

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeTargetExam(exam: string): string[] {
  return expandExamFilters(exam);
}

export default function SundayExamPage() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState("Student");
  const [targetExam, setTargetExam] = useState("");
  const [authReady, setAuthReady] = useState(false);

  const [questions, setQuestions] = useState<SundayQuestion[]>([]);
  const [loadingQuestions, setLoadingQuestions] = useState(true);
  const [loadError, setLoadError] = useState("");

  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(EXAM_DURATION_SECONDS);

  const [started, setStarted] = useState(false);
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [finished, setFinished] = useState(false);

  const [finalScore, setFinalScore] = useState(0);
  const [rank, setRank] = useState<number | null>(null);
  const [cutoff, setCutoff] = useState<number | null>(null);
  const submittedRef = useRef(false);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      try {
        if (user) {
          setUserId(user.uid);
          const snap = await getDoc(doc(db, "users", user.uid));
          if (snap.exists()) {
            const data = snap.data();
            setUserName(data.name || user.displayName || "Student");
            setTargetExam(typeof data.targetExam === "string" ? data.targetExam.trim() : "");
          } else {
            setUserName(user.displayName || "Student");
          }
        } else {
          setUserId(null);
        }
      } catch (err) {
        console.error("Sunday exam profile load error:", err);
      } finally {
        setAuthReady(true);
      }
    });

    return () => unsub();
  }, []);

  useEffect(() => {
    if (!authReady) return;

    async function loadQuestions() {
      try {
        setLoadingQuestions(true);
        setLoadError("");

        let snap;
        if (targetExam) {
          snap = await getDocs(
            query(
              collection(db, "questions"),
              where("exam", "in", normalizeTargetExam(targetExam)),
              limit(250)
            )
          );
        } else {
          snap = await getDocs(query(collection(db, "questions"), limit(250)));
        }

        // Fallback to general pool if user's exam has no questions yet
        if (snap.empty && targetExam) {
          snap = await getDocs(query(collection(db, "questions"), limit(250)));
        }

        const parsed: SundayQuestion[] = [];
        snap.forEach((d) => {
          const data: any = d.data();
          const primaryText = String(data.questionEn || data.question || "").trim();
          const opts = [data.optionA, data.optionB, data.optionC, data.optionD].map((o) =>
            cleanOptionText(String(o || ""))
          );
          if (!primaryText || opts.some((o) => !o)) return;

          const answerKey = String(data.answer || "").trim().toUpperCase();
          const keyIndex = ["A", "B", "C", "D"].indexOf(answerKey);
          const correctText = keyIndex >= 0 ? opts[keyIndex] : cleanOptionText(String(data.answer || ""));
          if (!isQualityQuestion(data, opts, correctText)) return;

          const rawHi = [data.optionAHi, data.optionBHi, data.optionCHi, data.optionDHi].map(
            (translation, idx) => cleanOptionTranslation(String(translation || ""), opts[idx])
          );

          parsed.push({
            id: d.id,
            question: primaryText,
            questionEn: primaryText,
            questionHi: String(data.questionHi || data.questionHindi || ""),
            options: opts,
            optionsEn: opts,
            optionsHi: rawHi,
            answer: correctText,
            topic: canonicalSubjectName(data.subject || data.topic || targetExam || "Mixed"),
            explanationEn: String(data.explanationEn || data.explanation || ""),
            explanationHi: String(data.explanationHi || data.explanationHindi || ""),
          });
        });

        const selectedQs = shuffle(dedupeByQuestionText(parsed)).slice(0, MAX_QUESTIONS);
        if (selectedQs.length === 0) {
          setLoadError("Abhi live exam ke liye questions available nahi hain. Kripya thodi der baad try karein.");
        } else {
          setQuestions(selectedQs);
          setAnswers(new Array(selectedQs.length).fill(""));
        }
      } catch (err) {
        console.error("Sunday exam load error:", err);
        setLoadError("Questions load nahi ho sake. Apna internet check karke dubara try karein.");
      } finally {
        setLoadingQuestions(false);
      }
    }

    void loadQuestions();
  }, [authReady, targetExam]);

  const handleFinish = async () => {
    if (submittedRef.current || questions.length === 0) return;
    submittedRef.current = true;
    setSubmitting(true);

    let score = 0;
    let correctCount = 0;
    questions.forEach((q, i) => {
      const selected = (answers[i] || "").trim();
      if (!selected) return;
      if (selected === q.answer) {
        score += 1;
        correctCount += 1;
      } else {
        score -= NEGATIVE_MARK;
      }
    });

    const netScore = Number(score.toFixed(2));
    setFinalScore(netScore);

    if (userId) {
      try {
        await addDoc(collection(db, "exam_results"), {
          userId,
          userName,
          score: correctCount,
          netScore,
          total: questions.length,
          examTrack: targetExam || "Weekly Live Exam",
          subject: "All Subjects",
          mode: "sunday-exam",
          createdAt: serverTimestamp(),
        });

        const wrongOrSkipped = questions.flatMap((q, i) => {
          const selected = (answers[i] || "").trim();
          if (selected === q.answer) return [];
          return [{
            userId,
            questionEn: q.questionEn || q.question,
            questionHi: q.questionHi || "",
            optionsEn: q.optionsEn || q.options,
            optionsHi: q.optionsHi || q.options,
            correctAnswer: q.answer,
            explanationEn: q.explanationEn || "",
            explanationHi: q.explanationHi || "",
            topic: q.topic || targetExam || "Mixed",
            timestamp: serverTimestamp(),
          }];
        });

        if (wrongOrSkipped.length > 0) {
          const batch = writeBatch(db);
          wrongOrSkipped.slice(0, 40).forEach((entry) => {
            batch.set(doc(collection(db, "weak_questions")), entry);
          });
          await batch.commit();
        }
      } catch (err) {
        console.error("Sunday exam submit error:", err);
      }
    }

    try {
      const snap = await getDocs(
        query(collection(db, "exam_results"), orderBy("score", "desc"), limit(200))
      );
      const scores = snap.docs
        .map((d) => Number(d.data().score || 0))
        .sort((a, b) => b - a);
      const better = scores.filter((s) => s > correctCount).length;
      setRank(better + 1);
      const cutoffIdx = Math.floor(scores.length * 0.2);
      setCutoff(scores[cutoffIdx] ?? 0);
    } catch (err) {
      console.error("Rank calculation error:", err);
    }

    setSubmitting(false);
    setFinished(true);
  };

  // Timer with safe single auto-submit
  useEffect(() => {
    if (!started || finished || submitting) return;

    if (timeLeft <= 0) {
      void handleFinish();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, started, finished, submitting]);

  const handleSelect = (opt: string) => {
    const updated = [...answers];
    updated[current] = opt;
    setAnswers(updated);
  };

  if (!authReady || loadingQuestions) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Preparing Weekly Sunday Exam...
        </p>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-sm space-y-4">
          <p className="text-sm font-bold text-rose-600">{loadError}</p>
          <div className="flex gap-2 justify-center">
            <Link href="/" className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-bold">
              Home
            </Link>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (submitting) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-wider">
          Calculating Rank &amp; Solutions...
        </p>
      </div>
    );
  }

  if (finished) {
    const rankSubtitle = [
      targetExam || "All Exams",
      rank ? `Rank #${rank}` : null,
      cutoff !== null ? `Top 20% Cutoff: ${cutoff}` : null,
    ]
      .filter(Boolean)
      .join(" • ");

    return (
      <TestResultAnalysis
        title="Weekly Sunday Exam Result"
        subtitle={rankSubtitle}
        questions={questions}
        answers={answers}
        score={finalScore}
        negativeMark={NEGATIVE_MARK}
        accent="blue"
        primaryButtonLabel="Back to Home"
        onPrimaryAction={() => router.push("/")}
        onWeakPractice={userId ? () => router.push("/weak") : undefined}
        onSecondaryAction={() => { window.location.href = "/leaderboard"; }}
      />
    );
  }

  if (!started) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 flex items-center justify-center p-4 text-slate-900">
        <div className="max-w-lg w-full bg-white rounded-3xl p-6 sm:p-8 shadow-2xl space-y-5">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
              <Trophy size={12} /> Free Weekly Test
            </span>
            <Link href="/" className="text-xs font-bold text-slate-500 hover:text-slate-800">
              ← Back
            </Link>
          </div>

          <div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              Sunday Live Exam
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 font-medium">
              {targetExam ? `${targetExam} aspirants ke liye` : "Sabhi SSC & Railway aspirants ke liye"} real exam pattern practice test.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-center">
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <span className="block text-base font-black text-slate-900">{questions.length}</span>
              <span className="block text-[10px] font-bold text-slate-500 uppercase">Questions</span>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <span className="block text-base font-black text-blue-600">40 min</span>
              <span className="block text-[10px] font-bold text-slate-500 uppercase">Duration</span>
            </div>
            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-3">
              <span className="block text-base font-black text-rose-600">-{NEGATIVE_MARK}</span>
              <span className="block text-[10px] font-bold text-slate-500 uppercase">Negative</span>
            </div>
          </div>

          <ul className="space-y-2 text-xs font-medium text-slate-600 bg-blue-50/60 border border-blue-100 rounded-2xl p-4">
            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-blue-600 shrink-0" /> Har sahi jawab ke liye +1 mark, galat ke liye -{NEGATIVE_MARK} mark.</li>
            <li className="flex items-center gap-2"><CheckCircle2 size={14} className="text-blue-600 shrink-0" /> Test ke baad turant Rank, Accuracy % aur Bilingual Solutions.</li>
            <li className="flex items-center gap-2"><ShieldCheck size={14} className="text-blue-600 shrink-0" />
              {userId ? `Logged in as ${userName} — rank leaderboard par save hogi.` : "Login karke doge toh aapki rank leaderboard par save hogi."}
            </li>
          </ul>

          <label className="flex items-center gap-2.5 text-xs font-bold text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={agree}
              onChange={(e) => setAgree(e.target.checked)}
              className="w-4 h-4 rounded text-blue-600"
            />
            Maine instructions padh liye hain aur test start karne ke liye ready hoon.
          </label>

          <div className="flex gap-2.5">
            {!userId && (
              <Link
                href="/login?redirect=/sunday-exam"
                className="flex-1 py-3.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-center text-xs font-black text-slate-800 uppercase tracking-wider transition"
              >
                Log In
              </Link>
            )}
            <button
              type="button"
              disabled={!agree}
              onClick={() => setStarted(true)}
              className={`flex-1 py-3.5 rounded-xl text-xs font-black uppercase tracking-wider transition ${
                agree
                  ? "bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/20"
                  : "bg-slate-200 text-slate-400 cursor-not-allowed"
              }`}
            >
              Start Test →
            </button>
          </div>
        </div>
      </div>
    );
  }

  const q = questions[current];

  return (
    <div className="min-h-screen bg-slate-50/70 pb-24 antialiased text-slate-900">
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 py-3">
        <div className="max-w-3xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.push("/")}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 shrink-0"
            >
              <ArrowLeft size={16} />
            </button>
            <div className="min-w-0">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 block">
                Sunday Live Exam
              </span>
              <h1 className="text-xs sm:text-sm font-black text-slate-900 truncate">
                {targetExam || "SSC & Railway"}
              </h1>
            </div>
          </div>

          <div
            className={`px-3.5 py-2 rounded-xl font-black text-sm sm:text-base flex items-center gap-1.5 border ${
              timeLeft < 300
                ? "bg-rose-50 text-rose-600 border-rose-200"
                : "bg-blue-50 text-blue-700 border-blue-200"
            }`}
          >
            <Timer size={15} />
            <span>{formatTimer(timeLeft)}</span>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 mt-6 space-y-5">
        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 sm:p-6 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
            <span className="text-[11px] font-black uppercase tracking-wider text-slate-400">
              Question {current + 1} of {questions.length}
            </span>
            <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-[10px] font-black text-indigo-700">
              {q.topic}
            </span>
          </div>

          <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
            <RichQuestionText text={q.questionEn || q.question} />
          </h2>
          {q.questionHi && (
            <p className="mt-2 pt-2 border-t border-slate-100 text-base font-medium text-slate-700 leading-relaxed font-hindi">
              <RichQuestionText text={q.questionHi} />
            </p>
          )}

          <div className="mt-5 space-y-2.5">
            {q.options.map((opt, i) => {
              const optHi = q.optionsHi?.[i] || "";
              const isSelected = answers[current] === opt;
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left rounded-xl border p-3.5 transition flex items-center gap-3 ${
                    isSelected
                      ? "border-blue-600 bg-blue-50/70 text-blue-900"
                      : "border-slate-200 bg-white hover:border-slate-300 text-slate-800"
                  }`}
                >
                  <span
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-black shrink-0 ${
                      isSelected ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-semibold break-words">{opt}</span>
                    {optHi && optHi !== opt && (
                      <span className="block text-xs font-medium text-slate-600 font-hindi mt-0.5 break-words">
                        {optHi}
                      </span>
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2.5">
            {current > 0 && (
              <button
                type="button"
                onClick={() => setCurrent(current - 1)}
                className="px-4 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center gap-1"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                if (current < questions.length - 1) setCurrent(current + 1);
                else void handleFinish();
              }}
              className="flex-1 h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black uppercase tracking-wider flex items-center justify-center gap-1.5"
            >
              {current === questions.length - 1 ? (
                <>
                  <Flag size={13} /> Submit Exam
                </>
              ) : answers[current] ? (
                <>
                  Save &amp; Next <ArrowRight size={13} />
                </>
              ) : (
                <>
                  Skip &amp; Next <ArrowRight size={13} />
                </>
              )}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200/80 p-5 shadow-sm">
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-3">
            Question Palette
          </span>
          <div className="grid grid-cols-8 sm:grid-cols-10 gap-2">
            {questions.map((_, i) => {
              const isCurrent = i === current;
              const isAnswered = !!answers[i];
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => setCurrent(i)}
                  className={`h-9 rounded-lg text-xs font-bold border transition ${
                    isCurrent
                      ? "bg-blue-600 border-blue-600 text-white"
                      : isAnswered
                        ? "bg-blue-50 border-blue-200 text-blue-700"
                        : "bg-slate-50 border-slate-200 text-slate-500"
                  }`}
                >
                  {i + 1}
                </button>
              );
            })}
          </div>
        </div>
      </main>
    </div>
  );
}
