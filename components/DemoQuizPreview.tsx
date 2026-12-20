"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  Sparkles,
  XCircle,
} from "lucide-react";

interface DemoQuestion {
  id: number;
  tag: string;
  questionEn: string;
  questionHi: string;
  options: { en: string; hi: string }[];
  correctIndex: number;
  explanationEn: string;
  explanationHi: string;
}

const DEMO_QUESTIONS: DemoQuestion[] = [
  {
    id: 1,
    tag: "SSC GD • Maths",
    questionEn:
      "If the price of a book is increased by 20% and then decreased by 20%, what is the net percentage change in its price?",
    questionHi:
      "यदि एक किताब की कीमत पहले 20% बढ़ाई जाती है और फिर 20% घटाई जाती है, तो उसकी कीमत में शुद्ध प्रतिशत परिवर्तन क्या होगा?",
    options: [
      { en: "No change (0%)", hi: "कोई परिवर्तन नहीं (0%)" },
      { en: "4% decrease", hi: "4% कमी" },
      { en: "4% increase", hi: "4% वृद्धि" },
      { en: "2% decrease", hi: "2% कमी" },
    ],
    correctIndex: 1,
    explanationEn:
      "Let original price = 100. After 20% increase → 120. After 20% decrease → 120 − 24 = 96. Net change = 4% decrease. Shortcut: −(x² / 100)% = −(400 / 100)% = −4%.",
    explanationHi:
      "माना मूल कीमत = 100। 20% वृद्धि के बाद → 120। फिर 20% कमी → 120 − 24 = 96। शुद्ध परिवर्तन = 4% कमी। शॉर्ट ट्रिक: −(x² / 100)% = −4%।",
  },
  {
    id: 2,
    tag: "SSC CGL • Reasoning",
    questionEn: "Find the next number in the series: 3, 8, 18, 38, 78, ?",
    questionHi: "श्रृंखला में अगली संख्या ज्ञात कीजिए: 3, 8, 18, 38, 78, ?",
    options: [
      { en: "148", hi: "148" },
      { en: "156", hi: "156" },
      { en: "158", hi: "158" },
      { en: "162", hi: "162" },
    ],
    correctIndex: 2,
    explanationEn:
      "Each term follows ×2 + 2: (3×2)+2 = 8, (8×2)+2 = 18, (18×2)+2 = 38, (38×2)+2 = 78. Next = (78×2)+2 = 158.",
    explanationHi:
      "हर पद ×2 + 2 नियम का पालन करता है: (3×2)+2 = 8, (8×2)+2 = 18, (18×2)+2 = 38, (38×2)+2 = 78। अगला पद = (78×2)+2 = 158।",
  },
  {
    id: 3,
    tag: "SSC CHSL • Polity / GK",
    questionEn:
      "Which Article of the Indian Constitution guarantees equality before law?",
    questionHi:
      "भारतीय संविधान का कौन-सा अनुच्छेद कानून के समक्ष समानता की गारंटी देता है?",
    options: [
      { en: "Article 14", hi: "अनुच्छेद 14" },
      { en: "Article 19", hi: "अनुच्छेद 19" },
      { en: "Article 21", hi: "अनुच्छेद 21" },
      { en: "Article 32", hi: "अनुच्छेद 32" },
    ],
    correctIndex: 0,
    explanationEn:
      "Article 14 guarantees equality before law and equal protection of the laws. Article 19 covers freedoms, Article 21 protects life & liberty, and Article 32 gives constitutional remedies.",
    explanationHi:
      "अनुच्छेद 14 कानून के समक्ष समानता और कानूनों के समान संरक्षण की गारंटी देता है। अनुच्छेद 19 स्वतंत्रता, 21 जीवन एवं व्यक्तिगत स्वतंत्रता, और 32 संवैधानिक उपचार से संबंधित है।",
  },
  {
    id: 4,
    tag: "RRB Group D • Science",
    questionEn: "What is the SI unit of Electric Current?",
    questionHi: "विद्युत धारा (Electric Current) का SI मात्रक क्या है?",
    options: [
      { en: "Volt", hi: "वोल्ट" },
      { en: "Ohm", hi: "ओम" },
      { en: "Ampere", hi: "एम्पीयर" },
      { en: "Watt", hi: "वाट" },
    ],
    correctIndex: 2,
    explanationEn:
      "Ampere (A) is the SI unit of Electric Current. Volt measures potential difference, Ohm measures resistance, and Watt measures power.",
    explanationHi:
      "विद्युत धारा का SI मात्रक एम्पीयर (A) है। वोल्ट विभवांतर का, ओम प्रतिरोध का और वाट शक्ति का मात्रक है।",
  },
  {
    id: 5,
    tag: "RRB NTPC • Maths",
    questionEn:
      "A train travels 216 km in 3 hours. What is its speed in m/s?",
    questionHi:
      "एक ट्रेन 3 घंटे में 216 किमी की दूरी तय करती है। उसकी चाल m/s में क्या होगी?",
    options: [
      { en: "15 m/s", hi: "15 m/s" },
      { en: "18 m/s", hi: "18 m/s" },
      { en: "20 m/s", hi: "20 m/s" },
      { en: "25 m/s", hi: "25 m/s" },
    ],
    correctIndex: 2,
    explanationEn:
      "Speed = 216 / 3 = 72 km/h. To convert km/h to m/s, multiply by 5/18: 72 × (5/18) = 20 m/s.",
    explanationHi:
      "चाल = 216 / 3 = 72 किमी/घंटा। m/s में बदलने के लिए 5/18 से गुणा करें: 72 × (5/18) = 20 m/s।",
  },
];

export default function DemoQuizPreview() {
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const q = DEMO_QUESTIONS[index];
  const answered = selected !== null;
  const isCorrect = selected === q.correctIndex;

  const handleSelect = (optIdx: number) => {
    if (answered) return;
    setSelected(optIdx);
    if (optIdx === q.correctIndex) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (index < DEMO_QUESTIONS.length - 1) {
      setIndex((prev) => prev + 1);
      setSelected(null);
    } else {
      setFinished(true);
    }
  };

  const handleRestart = () => {
    setIndex(0);
    setSelected(null);
    setScore(0);
    setFinished(false);
  };

  return (
    <div className="rounded-3xl border border-slate-200/90 bg-white p-5 sm:p-7 shadow-xl shadow-slate-200/50">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4 mb-5">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-emerald-700">
            <Sparkles size={11} /> Free Live Demo
          </span>
          <span className="text-[11px] font-bold text-slate-500">
            Bina Login Try Karo
          </span>
        </div>
        {!finished && (
          <span className="text-[11px] font-black text-slate-600 bg-slate-100 px-2.5 py-1 rounded-lg">
            Q {index + 1} / {DEMO_QUESTIONS.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="text-center py-6 space-y-4">
          <div className="mx-auto w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center text-2xl font-black">
            {score}/{DEMO_QUESTIONS.length}
          </div>
          <div>
            <h3 className="text-xl font-black text-slate-900">
              Demo Score: {score} / {DEMO_QUESTIONS.length} ({Math.round((score / DEMO_QUESTIONS.length) * 100)}%)
            </h3>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5 max-w-md mx-auto">
              Aise hi bilingual questions, turant explanation, weak topic tracking aur exam-wise tests ke liye apna free account banao.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 px-5 py-3 text-xs font-black text-white shadow-md shadow-blue-600/20 transition"
            >
              Free Account Banao <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={handleRestart}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 px-4 py-3 text-xs font-bold text-slate-700 transition"
            >
              <RotateCcw size={14} /> Dobara Try Karo
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="inline-block rounded-md bg-indigo-50 border border-indigo-100 px-2.5 py-1 text-[10px] font-black uppercase tracking-wide text-indigo-700">
              {q.tag}
            </span>
            <span className="text-[11px] font-bold text-slate-400">
              Score: {score}
            </span>
          </div>

          <div>
            <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
              {q.questionEn}
            </p>
            <p className="mt-1.5 text-sm font-medium text-slate-600 leading-relaxed font-hindi">
              {q.questionHi}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {q.options.map((opt, optIdx) => {
              const isThisSelected = selected === optIdx;
              const isThisCorrect = optIdx === q.correctIndex;

              let btnClass =
                "border-slate-200 bg-white hover:border-blue-400 hover:bg-blue-50/40 text-slate-800";
              if (answered) {
                if (isThisCorrect) {
                  btnClass =
                    "border-emerald-500 bg-emerald-50 text-emerald-900";
                } else if (isThisSelected && !isThisCorrect) {
                  btnClass = "border-rose-400 bg-rose-50 text-rose-900";
                } else {
                  btnClass = "border-slate-100 bg-slate-50 text-slate-400";
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  onClick={() => handleSelect(optIdx)}
                  disabled={answered}
                  className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition ${btnClass}`}
                >
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-slate-100 text-[10px] font-black text-slate-700">
                    {String.fromCharCode(65 + optIdx)}
                  </span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-xs font-bold leading-snug">
                      {opt.en}
                    </span>
                    {opt.hi !== opt.en && (
                      <span className="block text-[11px] font-medium opacity-80 font-hindi mt-0.5">
                        {opt.hi}
                      </span>
                    )}
                  </span>
                  {answered && isThisCorrect && (
                    <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                  )}
                  {answered && isThisSelected && !isThisCorrect && (
                    <XCircle size={16} className="text-rose-600 shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {answered && (
            <div
              className={`rounded-2xl border p-4 space-y-1.5 ${
                isCorrect
                  ? "border-emerald-200 bg-emerald-50/70"
                  : "border-amber-200 bg-amber-50/70"
              }`}
            >
              <p
                className={`text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                  isCorrect ? "text-emerald-700" : "text-amber-800"
                }`}
              >
                <BookOpen size={13} />
                {isCorrect ? "Sahi Jawab! Explanation:" : "Galti Hui — Sahi Solution Dekho:"}
              </p>
              <p className="text-xs font-medium text-slate-800 leading-relaxed">
                {q.explanationEn}
              </p>
              <p className="text-xs font-medium text-slate-700 leading-relaxed font-hindi">
                {q.explanationHi}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-bold text-white transition"
                >
                  {index < DEMO_QUESTIONS.length - 1 ? "Next Question" : "Result Dekho"}
                  <ArrowRight size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
