"use client";

export const dynamic = 'force-dynamic';

import {
  useEffect,
  useState,
  useMemo,
} from "react";

import { useRouter } from "next/navigation";

import {
  db,
  auth,
} from "@/lib/firebase-client";

import {
  collection,
  doc,
  getDocs,
  addDoc,
  onSnapshot,
  query,
  serverTimestamp,
  where,
  limit,
  writeBatch,
} from "firebase/firestore";

import { useAuthState } from "react-firebase-hooks/auth";
import { cleanOptionText, cleanOptionTranslation } from "@/lib/question-options";
import { getExamTestConfig, formatTimer } from "@/lib/timer-config";
import { useCountdownTimer } from "@/lib/useCountdownTimer";
import { Timer, CheckCircle, ArrowLeft, ArrowRight, Flag, BookOpen } from "lucide-react";
import { getSubjectsForExam } from "@/lib/examSubjects";
import { checkTrialStatus } from "@/lib/trial-check";
import { canUseFreeQuota, recordFreeAttemptUsed } from "@/lib/freemium";
import TestResultAnalysis from "@/components/TestResultAnalysis";
import UpgradeLimitCard from "@/components/UpgradeLimitCard";
import RichQuestionText from "@/components/RichQuestionText";
import {
  canonicalSubjectName,
  dedupeByQuestionText,
  expandExamFilters,
  isQualityQuestion,
} from "@/lib/question-quality";

interface Question {
  id: string;
  question: string;
  questionEn?: string;
  questionHi?: string;
  options: string[];
  optionsEn?: string[];
  optionsHi?: string[];
  answer: string;
  examName?: string;
  topic?: string;
  explanationEn?: string;
  explanationHi?: string;
}

type Phase =
  | "loading"
  | "limit-reached"
  | "subject-select"
  | "quiz"
  | "submitting"
  | "result";

const TOTAL_QUESTIONS = 15;
const TEST_DURATION = getExamTestConfig("daily-challenge", undefined, TOTAL_QUESTIONS);

// 🎯 Double-pass Fisher-Yates with crypto randomness
function getSecureRandom(): number {
  if (typeof window !== "undefined" && window.crypto && window.crypto.getRandomValues) {
    const arr = new Uint32Array(1);
    window.crypto.getRandomValues(arr);
    return arr[0] / (0xffffffff + 1);
  }
  return Math.random();
}

function fisherYatesShuffle(arr: number[]): number[] {
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(getSecureRandom() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function shuffleQuestionOptions(optEn: string[], optHi: string[], correctIndex: number) {
  let indices = fisherYatesShuffle([0, 1, 2, 3]);
  indices = fisherYatesShuffle(indices);

  const newOptEn = indices.map((idx) => optEn[idx]);
  const newOptHi = indices.map((idx) => optHi[idx]);
  const newCorrectIndex = indices.indexOf(correctIndex);
  const newCorrectText = newOptEn[newCorrectIndex];

  return { newOptEn, newOptHi, newCorrectText };
}

export default function DailyChallengePage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("loading");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<string[]>([]);
  const [current, setCurrent] = useState(0);
  const { remainingSeconds: timeLeft, reset: resetTimer } = useCountdownTimer(
    TEST_DURATION.seconds,
    phase === "quiz",
    () => { void finishTest(); }
  );
  const [score, setScore] = useState(0);
  const [error, setError] = useState("");
  const [targetExam, setTargetExam] = useState("");
  const [user, authLoading, authError] = useAuthState(auth);

  const [availableSubjects, setAvailableSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState("");
  const [hasFullAccess, setHasFullAccess] = useState(true);
  const [freeTestsUsedToday, setFreeTestsUsedToday] = useState(0);

  const normalizeTargetExam = (exam: string) => expandExamFilters(exam);

  const q = useMemo(() => {
    return (
      questions[current] || {
        id: "",
        question: "",
        questionEn: "",
        questionHi: "",
        options: [],
        optionsEn: [],
        optionsHi: [],
        answer: "",
        examName: targetExam,
        topic: ""
      }
    );
  }, [questions, current, targetExam]);

  // LOAD USER META DATA
  useEffect(() => {
    if (authLoading) return;

    if (authError) {
      setError("Login verify karne me dikkat aayi. Kripya dubara try karein.");
      setPhase("result");
      return;
    }

    if (!user) {
      setError("Daily Practice Test ke liye kripya pehle login karein.");
      setPhase("result");
      return;
    }

    const userRef = doc(db, "users", user.uid);

    const unsubscribe = onSnapshot(
      userRef,
      (snap) => {
        if (!snap.exists()) {
          setError("Aapka profile nahi mila. Kripya profile complete karein.");
          setPhase("result");
          return;
        }

        const data = snap.data();
        const trial = checkTrialStatus(data);
        setHasFullAccess(trial.hasAccess);

        if (!trial.hasAccess) {
          void canUseFreeQuota(user.uid, "daily").then((quota) => {
            setFreeTestsUsedToday(quota.used);
          });
        }

        const exam = data?.targetExam?.trim();

        if (!exam) {
          setError("Profile me Target Exam set nahi hai. Kripya exam select karein.");
          setPhase("result");
          return;
        }

        setTargetExam(exam);
      },
      (err) => {
        console.error(err);
        setError("Profile load nahi ho saka. Internet check karke retry karein.");
        setPhase("result");
      }
    );

    return () => unsubscribe();
  }, [user, authLoading, authError]);

  // STEP 1 — FETCH AVAILABLE SUBJECTS FOR THIS EXAM
  useEffect(() => {
    if (!targetExam) return;

    async function loadSubjects() {
      try {
        setError("");

        const examFilters = normalizeTargetExam(targetExam);

        const snap = await getDocs(
          query(
            collection(db, "questions"),
            where("exam", "in", examFilters),
            limit(500)
          )
        );

        const subjectSet = new Set<string>();
        snap.forEach((d) => {
          const data: any = d.data();
          const subj = data.subject || data.topic;
          if (subj) subjectSet.add(subj);
        });

        const subjectList = getSubjectsForExam(targetExam, Array.from(subjectSet).sort());

        setAvailableSubjects(subjectList);
        setPhase("subject-select");
      } catch (err) {
        console.error(err);
        setError("Failed to load subjects.");
        setPhase("result");
      }
    }

    loadSubjects();
  }, [targetExam]);

  // STEP 2 — LOAD QUESTIONS FOR SELECTED SUBJECT
  const startQuizForSubject = async (subject: string) => {
    try {
      if (!hasFullAccess && user?.uid) {
        const quota = await canUseFreeQuota(user.uid, "daily");
        setFreeTestsUsedToday(quota.used);
        if (!quota.allowed) {
          setPhase("limit-reached");
          return;
        }
      }

      setSelectedSubject(subject);
      setPhase("loading");
      setError("");
      setQuestions([]);
      setAnswers([]);
      setCurrent(0);
      resetTimer();

      const examFilters = normalizeTargetExam(targetExam);

      let snap = await getDocs(
        query(
          collection(db, "questions"),
          where("exam", "in", examFilters),
          where("subject", "==", subject),
          limit(150)
        )
      );

      // If a configured/default subject has no rows yet, use any question
      // for the exam so the practice flow remains usable.
      if (snap.empty) {
        snap = await getDocs(
          query(
            collection(db, "questions"),
            where("exam", "in", examFilters),
            limit(150)
          )
        );
      }

      let arr: Question[] = [];

      snap.forEach((d) => {
        const data: any = d.data();
        const answerKey = data.answer?.toString().toUpperCase();

        const optionMap: Record<string, string> = {
          A: data.optionA,
          B: data.optionB,
          C: data.optionC,
          D: data.optionD,
        };
        const answerValue = optionMap[answerKey];

        const primaryText = data.questionEn || data.question || "";

        const allOptionsPresent =
          data.optionA && data.optionB && data.optionC && data.optionD;

        if (!primaryText || !allOptionsPresent || !answerValue) {
          return;
        }

        const rawOptEn = [data.optionA, data.optionB, data.optionC, data.optionD]
          .map((option) => cleanOptionText(String(option || "")));
        const rawOptHi = [data.optionAHi, data.optionBHi, data.optionCHi, data.optionDHi]
          .map((translation, index) => cleanOptionTranslation(String(translation || ""), rawOptEn[index]));

        const resolvedAnsText = cleanOptionText(String(answerValue || ""));
        if (!isQualityQuestion(data, rawOptEn, resolvedAnsText)) {
          return;
        }

        const correctIndex = ["A", "B", "C", "D"].indexOf(answerKey);

        const { newOptEn, newOptHi, newCorrectText } = shuffleQuestionOptions(
          rawOptEn,
          rawOptHi,
          correctIndex
        );

        arr.push({
          id: d.id,
          question: primaryText,
          questionEn: primaryText,
          questionHi: data.questionHi || data.questionHindi || "",
          options: newOptEn,
          optionsEn: newOptEn,
          optionsHi: newOptHi,
          answer: newCorrectText,
          examName: data.exam || targetExam,
          topic: canonicalSubjectName(data.subject || data.topic || targetExam),
          explanationEn: data.explanationEn || data.explanation || "",
          explanationHi: data.explanationHi || data.explanationHindi || "",
        });
      });

      arr = dedupeByQuestionText(arr)
        .sort(() => Math.random() - 0.5)
        .slice(0, TOTAL_QUESTIONS);

      if (arr.length === 0) {
        setError(`No verified questions found for ${subject} in ${targetExam}.`);
        setPhase("result");
        return;
      }

      setQuestions(arr);
      setAnswers(new Array(arr.length).fill(""));
      setPhase("quiz");
    } catch (err) {
      console.error(err);
      setError("Critical framework exception parsing standard database vectors.");
      setPhase("result");
    }
  };

  // MASTER TIMER
  const selectAnswer = (option: string) => {
    const updated = [...answers];
    updated[current] = option;
    setAnswers(updated);
  };

  const nextQuestion = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
    } else {
      finishTest();
    }
  };

  // 🎯 FINISH TEST (CLEAN: NO TRIAL DATE EXTENSIONS)
  const finishTest = async () => {
    setPhase("submitting");

    let finalScore = 0;
    questions.forEach((q, i) => {
      if (answers[i] === q.answer) finalScore++;
    });

    setScore(finalScore);

    const activeUserId = user?.uid || auth.currentUser?.uid || "guest";

    try {
      // 1. Record Exam Result
      await addDoc(collection(db, "exam_results"), {
        userId: activeUserId,
        userName: user?.displayName || user?.email || "Student",
        score: finalScore,
        total: questions.length,
        examTrack: targetExam,
        subject: selectedSubject,
        mode: "daily",
        createdAt: serverTimestamp(),
      });

      if (!hasFullAccess && activeUserId !== "guest") {
        recordFreeAttemptUsed(activeUserId, "daily");
        setFreeTestsUsedToday((prev) => prev + 1);
      }

      // 2. Commit Weak Questions Log
      const weakQuestionsToLog = questions.flatMap((q, i) => {
        const selectedAnswer = (answers[i] || "").trim();

        if (selectedAnswer === q.answer) {
          return [];
        }

        return [{
          userId: activeUserId,
          questionEn: q.questionEn || q.question || "",
          questionHi: q.questionHi || "",
          optionsEn: q.optionsEn || q.options || [],
          optionsHi: q.optionsHi || q.options || [],
          correctAnswer: q.answer,
          explanationEn: q.explanationEn || "",
          explanationHi: q.explanationHi || "",
          topic: q.topic || targetExam,
          timestamp: serverTimestamp(),
        }];
      });

      if (weakQuestionsToLog.length > 0) {
        const batch = writeBatch(db);

        weakQuestionsToLog.forEach((entry) => {
          const ref = doc(collection(db, "weak_questions"));
          batch.set(ref, entry);
        });

        await batch.commit();
      }
    } catch (err) {
      console.log("Database submission block error:", err);
    }

    setPhase("result");
  };

  // LOADING
  if (phase === "loading") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
          Loading Daily Practice Test...
        </p>
      </div>
    );
  }

  // DAILY FREE LIMIT REACHED (SMART FREEMIUM)
  if (phase === "limit-reached") {
    return (
      <UpgradeLimitCard
        highlightBadge="Aaj ka 1 Free Daily Test Complete"
        title="Unlimited Daily Tests Unlock Karo"
        description="Free Mode me aap roz 1 Daily Practice Test bilkul free de sakte ho. Sabhi subjects ke unlimited daily tests, PYQ papers aur Weak Topic revision ke liye Full Pass lo."
        onBack={() => setPhase("subject-select")}
        backLabel="Back to Subjects"
      />
    );
  }

  // SUBJECT SELECTION SCREEN
  if (phase === "subject-select") {
    return (
      <div className="min-h-screen bg-slate-50/50 pb-32">
        <header className="bg-white border-b border-slate-200/80 sticky top-0 z-50 backdrop-blur-md">
          <div className="max-w-2xl mx-auto px-4 py-3.5 flex items-center gap-3">
            <button
              onClick={() => router.back()}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 active:scale-95 transition flex-shrink-0"
            >
              <ArrowLeft size={16} />
            </button>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                Daily Challenge
              </span>
              <h1 className="text-sm font-black tracking-tight text-slate-800 uppercase">
                {targetExam}
              </h1>
            </div>
          </div>
        </header>

        <div className="max-w-2xl mx-auto px-4 mt-8">
          <h2 className="text-xl font-black text-slate-900 mb-1">Choose a Subject</h2>
          <p className="text-slate-500 text-sm mb-2">Ek subject select karo, {TOTAL_QUESTIONS} verified questions milenge practice ke liye.</p>
          <p className="text-amber-700 text-xs font-bold mb-4">{TEST_DURATION.label} · {TEST_DURATION.badge}</p>
          {!hasFullAccess && (
            <div className="mb-5 rounded-2xl border border-blue-200 bg-blue-50/70 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-bold text-blue-900">
                {freeTestsUsedToday === 0
                  ? "🎁 Aaj ka 1 Free Daily Test baki hai!"
                  : "✅ Aaj ka 1 Free Daily Test complete — kal naya free test milega."}
              </span>
              <button
                type="button"
                onClick={() => router.push("/premium")}
                className="font-black text-blue-700 underline"
              >
                Unlimited — ₹49/mo
              </button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableSubjects.map((subject) => (
              <button
                key={subject}
                onClick={() => startQuizForSubject(subject)}
                className="bg-white border border-slate-200 hover:border-blue-500 rounded-2xl p-5 text-left shadow-sm hover:shadow-md transition-all flex items-center gap-3 group"
              >
                <div className="bg-blue-50 text-blue-600 p-2.5 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-all">
                  <BookOpen size={18} />
                </div>
                <span className="font-bold text-sm text-slate-800">{subject}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (phase === "submitting") {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-4 border-emerald-600 border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 text-xs font-bold text-slate-500 uppercase tracking-widest">
          Saving your score &amp; analysis...
        </p>
      </div>
    );
  }

  if (phase === "result") {
    if (error) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4">
          <div className="max-w-md w-full bg-white border border-slate-200 p-6 rounded-2xl shadow-sm text-center">
            <p className="text-red-500 font-bold text-sm tracking-tight">{error}</p>
            <div className="flex gap-2 mt-4 justify-center">
              <button
                onClick={() => router.back()}
                className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl text-xs font-bold"
              >
                Go Back
              </button>
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold"
              >
                Try Again
              </button>
            </div>
          </div>
        </div>
      );
    }

    return (
      <TestResultAnalysis
        title="Test Result & Analysis"
        subtitle={`${selectedSubject} • ${targetExam}`}
        questions={questions}
        answers={answers}
        score={score}
        accent="blue"
        primaryButtonLabel="Another Subject"
        onPrimaryAction={() => setPhase("subject-select")}
        onWeakPractice={() => router.push("/weak")}
        onSecondaryAction={() => { window.location.href = "/leaderboard"; }}
      />
    );
  }

  // QUIZ SCREEN
  return (
    <div className="min-h-screen bg-slate-50/50 pb-32 antialiased text-slate-900 selection:bg-blue-600 selection:text-white">

      <header className="bg-white border-b border-slate-200/80 sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-3xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setPhase("subject-select")}
              className="w-9 h-9 rounded-xl bg-slate-100 hover:bg-slate-200 flex items-center justify-center text-slate-600 active:scale-95 transition flex-shrink-0"
            >
              <ArrowLeft size={16} />
            </button>

            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block">
                {selectedSubject}
              </span>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                <h1 className="text-sm font-black tracking-tight text-slate-800 uppercase">
                  {targetExam}
                </h1>
              </div>
            </div>
          </div>

          <div className="bg-red-50 text-red-600 border border-red-100 px-4 py-2 rounded-xl font-black text-lg tracking-tight flex items-center gap-2 shadow-sm">
            <Timer size={16} className="animate-pulse" />
            <span>{formatTimer(timeLeft)}</span>
          </div>
        </div>

        <div className="h-1 w-full bg-slate-100 relative">
          <div
            className="h-full bg-blue-600 transition-all duration-300 rounded-r"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 mt-6 space-y-6">

        <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between mb-5 border-b border-slate-100 pb-3">
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block">
                Question {current + 1} of {questions.length}
              </span>
              <span className="inline-block mt-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-md text-[10px] font-black px-2 py-0.5 uppercase tracking-wide">
                {selectedSubject}
              </span>
            </div>
            <div className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-600 flex items-center gap-1.5">
              <CheckCircle size={12} className="text-blue-500" />
              <span>{answers.filter(Boolean).length} Answered</span>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-xl font-black leading-relaxed text-slate-900 tracking-tight mb-4">
              <RichQuestionText text={q.questionEn || q.question} />
            </h2>
            {q.questionHi && (
              <>
                <div className="border-t border-slate-200 my-4"></div>
                <h2 className="text-xl font-bold leading-relaxed text-slate-700 tracking-tight font-hindi">
                  <RichQuestionText text={q.questionHi} />
                </h2>
              </>
            )}
          </div>

          <div className="space-y-3">
            {q.optionsEn.map((optEn: string, i: number) => {
              const optHi = q.optionsHi?.[i] || "";
              const isSelected = answers[current] === optEn;
              return (
                <button
                  key={i}
                  onClick={() => selectAnswer(optEn)}
                  className={`w-full text-left rounded-xl border p-4 transition-all duration-200 flex items-center gap-4 group ${isSelected
                      ? "border-blue-600 bg-blue-50/60 shadow-sm shadow-blue-600/5 text-blue-900"
                      : "border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/40 text-slate-800"
                    }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-xs transition-all flex-shrink-0 ${isSelected
                        ? "bg-blue-600 text-white"
                        : "bg-slate-100 text-slate-500 group-hover:bg-slate-200"
                      }`}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold leading-relaxed break-words">
                      {optEn}
                    </div>
                    {optHi && (
                      <div className="text-xs font-medium text-slate-600 mt-1 font-hindi break-words">
                        {optHi}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-3">
            {current > 0 && (
              <button
                onClick={() => setCurrent(current - 1)}
                className="inline-flex items-center gap-1 px-4 h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all border border-slate-200/40"
              >
                <ArrowLeft size={14} /> Back
              </button>
            )}
            <button
              onClick={nextQuestion}
              className="flex-1 h-11 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-1 shadow-sm uppercase tracking-wider bg-slate-900 hover:bg-slate-800 text-white"
            >
              {current === questions.length - 1 ? (
                <>
                  <Flag size={13} /> Submit Test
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
          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 block mb-3.5">
            Question Palette
          </span>
          <div className="grid grid-cols-6 sm:grid-cols-10 gap-2">
            {questions.slice(0, TOTAL_QUESTIONS).map((_, i) => {
              const isCurrent = i === current;
              const isAnswered = !!answers[i];
              return (
                <button
                  key={i}
                  onClick={() => setCurrent(i)}
                  className={`h-9 rounded-lg font-bold text-xs transition-all border ${isCurrent
                      ? "bg-blue-600 border-blue-600 text-white shadow-sm ring-2 ring-blue-100"
                      : isAnswered
                        ? "bg-blue-50 border-blue-200 text-blue-600 font-black"
                        : "bg-slate-50/50 border-slate-200/60 text-slate-400 font-medium"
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