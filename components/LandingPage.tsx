"use client";

import Image from "next/image";
import Link from "next/link";
import loadClientComponent from "next/dynamic";
import {
  ArrowRight,
  CheckCircle2,
  Crown,
  Facebook,
  Flame,
  Heart,
  Instagram,
  Languages,
  Linkedin,
  Lock,
  Mail,
  Newspaper,
  ScrollText,
  ShieldCheck,
  Target,
  Trophy,
  Video,
  Youtube,
  Zap,
} from "lucide-react";
import DemoQuizPreview from "@/components/DemoQuizPreview";

const WhatsAppButton = loadClientComponent(
  () => import("@/components/WhatsAppButton"),
  { ssr: false, loading: () => null }
);

const SSC_EXAMS = [
  "SSC GD",
  "SSC CGL",
  "SSC CHSL",
  "SSC MTS",
  "SSC CPO",
  "SSC Stenographer",
  "SSC JE",
];

const RAILWAY_EXAMS = [
  "RRB NTPC",
  "RRB Group D",
  "RRB ALP",
  "RRB Technician",
  "RRB JE",
  "RRB SSE",
  "RRB Paramedical",
  "RRB Ministerial & Isolated",
  "RRB Apprentice",
];

const FEATURES = [
  {
    icon: Flame,
    title: "Daily 15-Q Practice Test",
    desc: "Apne exam ke subject-wise daily tests do — Right, Wrong, Skipped, Accuracy % aur full solution ke saath.",
    color: "bg-rose-50 text-rose-600",
  },
  {
    icon: ScrollText,
    title: "PYQ Sets + Detailed Solutions",
    desc: "Previous year questions ko year aur shift ke hisaab se solve karo aur har sawal ka explanation padho.",
    color: "bg-indigo-50 text-indigo-600",
  },
  {
    icon: Target,
    title: "Weak Practice Tracker",
    desc: "Har galat ya skipped sawal automatically Weak List me save hota hai — exam se pehle wahi revise karo.",
    color: "bg-blue-50 text-blue-600",
  },
  {
    icon: Video,
    title: "Strict Exam-Wise Classes",
    desc: "SSC GD wale ko sirf SSC GD, SSC CGL wale ko sirf SSC CGL video classes — zero clutter, zero confusion.",
    color: "bg-amber-50 text-amber-600",
  },
  {
    icon: Newspaper,
    title: "Daily Current Affairs",
    desc: "Exam-focused 10 latest current affairs sawal Hindi aur English dono bhasha me explanation ke saath.",
    color: "bg-emerald-50 text-emerald-600",
  },
  {
    icon: Trophy,
    title: "All India Leaderboard",
    desc: "Doosre aspirants ke saath apni rank compare karo aur consistent daily practice se score upar le jao.",
    color: "bg-violet-50 text-violet-600",
  },
];

const FAQS = [
  {
    q: "Kya pehle free me test try kar sakte hain? 3-day trial ke baad kya hoga?",
    a: "Haan! Upar 5-question ka Live Demo bina login try karo. Signup par 3 din sab kuch unlimited free milta hai. Trial ke baad bhi roz 1 Daily Test, 1 Mixed PYQ, 1 Current Affairs set, Weekly Sunday Exam aur Videos hamesha FREE rehte hain!",
  },
  {
    q: "Kya questions Hindi aur English dono me hote hain?",
    a: "Haan, har question, options aur solution Hindi + English (bilingual) me diya jata hai taaki dono medium ke students aasani se padh sakein.",
  },
  {
    q: "Kya SSC CGL wale ko SSC GD ka video dikhega?",
    a: "Bilkul nahi. Aap jo Target Exam select karoge, dashboard aur Video Classes page par sirf usi exam ke videos dikhenge.",
  },
  {
    q: "Payment kitna safe hai aur kya auto-debit hota hai?",
    a: "Sabhi payments Razorpay ke secure gateway (UPI, GPay, PhonePe, Paytm, Card) se hote hain. Koi hidden auto-debit nahi hai — validity khatam hone par khud decide karein.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-900 font-sans selection:bg-blue-600 selection:text-white">
      {/* STICKY TOP NAVBAR */}
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-xl border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3">
          <Link href="/" className="flex items-center gap-2 min-w-0">
            <div className="w-9 h-9 shrink-0">
              <Image
                src="/logo.svg"
                alt="SoniLearn Logo"
                width={36}
                height={36}
                priority
                className="w-full h-full"
              />
            </div>
            <div className="min-w-0">
              <span className="block text-base sm:text-lg font-black text-blue-700 tracking-tight leading-none">
                SONI<span className="text-cyan-500">learn</span>
              </span>
              <span className="block text-[9px] font-bold uppercase tracking-wider text-slate-500 mt-0.5 truncate">
                SSC &amp; Railway Practice
              </span>
            </div>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#demo" className="hover:text-blue-600 transition">Free Demo</a>
            <a href="#exams" className="hover:text-blue-600 transition">Exams</a>
            <a href="#features" className="hover:text-blue-600 transition">Features</a>
            <a href="#pricing" className="hover:text-blue-600 transition">Pricing</a>
            <Link href="/videos" className="hover:text-blue-600 transition">Videos</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              href="/login"
              className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3.5 py-2 text-xs font-bold text-slate-700 transition whitespace-nowrap"
            >
              Log In
            </Link>
            <Link
              href="/signup"
              className="rounded-xl bg-blue-600 hover:bg-blue-700 px-3.5 sm:px-4 py-2 text-xs font-black text-white shadow-sm shadow-blue-600/20 transition whitespace-nowrap"
            >
              Start Free
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-slate-950 text-white border-b border-slate-800">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(37,99,235,0.28),transparent_45%),radial-gradient(circle_at_bottom_right,rgba(6,182,212,0.18),transparent_40%)] pointer-events-none" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20 grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-10 items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-3 py-1 text-[10px] sm:text-xs font-bold text-cyan-200 mb-5">
              <Languages size={13} /> Hindi + English Bilingual Practice Platform
            </div>
            <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-[1.12]">
              SSC &amp; Railway Exams ki{" "}
              <span className="bg-gradient-to-r from-blue-400 via-cyan-300 to-emerald-300 bg-clip-text text-transparent">
                Smart Practice
              </span>{" "}
              — Sirf ₹49/month
            </h1>
            <p className="mt-4 text-sm sm:text-base text-slate-300 font-medium leading-relaxed max-w-xl">
              Rozana daily practice tests, PYQ sets, detailed Hindi/English solutions, weak topic revision aur aapke exam ke hisaab se video classes — bina clutter aur bina kisi ad ke.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 hover:bg-blue-500 px-6 py-3.5 text-sm font-black text-white shadow-lg shadow-blue-600/30 transition active:scale-95"
              >
                3-Day Free Trial Shuru Karo <ArrowRight size={16} />
              </Link>
              <a
                href="#demo"
                className="inline-flex items-center gap-2 rounded-2xl border border-white/15 bg-white/10 hover:bg-white/15 px-5 py-3.5 text-sm font-bold text-white transition"
              >
                Pehle Free Demo Try Karo
              </a>
            </div>

            {/* HONEST TRUST SIGNALS (No fake user counts) */}
            <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <p className="text-base font-black text-white">16 Exams</p>
                <p className="text-[11px] font-medium text-slate-400">SSC &amp; Railway Tracks</p>
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <p className="text-base font-black text-cyan-300">Hindi + Eng</p>
                <p className="text-[11px] font-medium text-slate-400">Bilingual Solutions</p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-2xl border border-white/10 bg-white/5 px-3.5 py-3">
                <p className="text-base font-black text-emerald-300">Zero Ads</p>
                <p className="text-[11px] font-medium text-slate-400">Razorpay Secured</p>
              </div>
            </div>
          </div>

          {/* RIGHT SIDE: LIVE FREE DEMO */}
          <div id="demo" className="scroll-mt-24 text-slate-900">
            <DemoQuizPreview />
          </div>
        </div>
      </section>

      {/* SUPPORTED EXAMS */}
      <section id="exams" className="scroll-mt-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-9">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">
            Exam-Wise Separation
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            Apna Target Exam Chuno — Sirf Usi ki Padhai Dikhegi
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
            SSC GD, SSC CGL aur Railway exams ke questions aur video classes bilkul alag-alag rehte hain.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-black uppercase tracking-wider text-blue-700 mb-3 flex items-center gap-2">
              <Zap size={16} /> SSC Exams ({SSC_EXAMS.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {SSC_EXAMS.map((exam) => (
                <Link
                  key={exam}
                  href="/signup"
                  className="rounded-xl border border-blue-100 bg-blue-50/70 hover:bg-blue-600 hover:text-white hover:border-blue-600 px-3 py-2 text-xs font-bold text-blue-900 transition"
                >
                  {exam}
                </Link>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-black uppercase tracking-wider text-indigo-700 mb-3 flex items-center gap-2">
              <ScrollText size={16} /> Railway (RRB) Exams ({RAILWAY_EXAMS.length})
            </h3>
            <div className="flex flex-wrap gap-2">
              {RAILWAY_EXAMS.map((exam) => (
                <Link
                  key={exam}
                  href="/signup"
                  className="rounded-xl border border-indigo-100 bg-indigo-50/70 hover:bg-indigo-600 hover:text-white hover:border-indigo-600 px-3 py-2 text-xs font-bold text-indigo-900 transition"
                >
                  {exam}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES GRID */}
      <section id="features" className="scroll-mt-20 bg-white border-y border-slate-200/80 py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">
              Built for Serious Aspirants
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Har Feature Jo Aapka Exam Score Badhata Hai
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="rounded-3xl border border-slate-200/80 bg-slate-50/50 p-6 hover:border-blue-300 hover:bg-white transition shadow-sm"
                >
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${item.color}`}>
                    <Icon size={22} />
                  </div>
                  <h3 className="text-base font-black text-slate-900">{item.title}</h3>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-500 leading-relaxed font-medium">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING SECTION */}
      <section id="pricing" className="scroll-mt-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="text-[10px] font-black uppercase tracking-widest text-blue-600">
            Simple &amp; Honest Pricing
          </span>
          <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
            No Hidden Charges. No Auto-Debit.
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-500 font-medium">
            3 din poora free trial + uske baad bhi roz free tests. Unlimited PYQ, Weak Bank aur Warrior Battle ke liye sirf ₹49/month.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            {
              name: "Monthly Pass",
              price: "₹49",
              duration: "30 Days",
              badge: null,
              highlight: false,
              note: "Trial karne ke liye best",
            },
            {
              name: "Quarterly Pass",
              price: "₹129",
              duration: "90 Days",
              badge: "Most Popular",
              highlight: true,
              note: "Sirf ₹43 / month effectively",
            },
            {
              name: "Yearly Pass",
              price: "₹499",
              duration: "365 Days",
              badge: "Best Value",
              highlight: false,
              note: "12 monthly renewals se ₹89 bachat",
            },
          ].map((plan) => (
            <div
              key={plan.name}
              className={`relative rounded-3xl p-6 flex flex-col justify-between border ${
                plan.highlight
                  ? "bg-slate-900 text-white border-slate-900 shadow-xl"
                  : "bg-white text-slate-900 border-slate-200 shadow-sm"
              }`}
            >
              <div>
                {plan.badge && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400 text-slate-950 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider mb-3">
                    <Crown size={11} /> {plan.badge}
                  </span>
                )}
                <h3 className="text-lg font-black">{plan.name}</h3>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="text-4xl font-black tracking-tight">{plan.price}</span>
                  <span className={`text-xs font-bold ${plan.highlight ? "text-slate-400" : "text-slate-500"}`}>
                    / {plan.duration}
                  </span>
                </div>
                <p className={`mt-1 text-xs font-semibold ${plan.highlight ? "text-cyan-300" : "text-blue-600"}`}>
                  {plan.note}
                </p>

                <ul className="mt-5 space-y-2.5 text-xs font-medium">
                  {[
                    "Sabhi Daily Tests + Explanations",
                    "PYQ Practice + Weak Topic Revision",
                    "Exam-Wise Video Classes & Notes",
                    "Current Affairs & Leaderboard",
                    "100% Ad-Free Experience",
                  ].map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2">
                      <CheckCircle2
                        size={15}
                        className={plan.highlight ? "text-emerald-400 shrink-0" : "text-emerald-600 shrink-0"}
                      />
                      <span className={plan.highlight ? "text-slate-200" : "text-slate-700"}>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href="/signup"
                className={`mt-6 w-full rounded-xl py-3 text-center text-xs font-black uppercase tracking-wider transition ${
                  plan.highlight
                    ? "bg-blue-600 hover:bg-blue-500 text-white"
                    : "bg-slate-900 hover:bg-slate-800 text-white"
                }`}
              >
                Start Free Trial →
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-[11px] font-bold text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck size={15} className="text-emerald-600" /> Razorpay Verified Checkout
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock size={14} className="text-blue-600" /> UPI, PhonePe, GPay, Paytm, Cards
          </span>
          <Link href="/refund" className="underline hover:text-blue-600">
            Refund Policy Dekho
          </Link>
        </div>
      </section>

      {/* REAL FOUNDER TRANSPARENCY CARD */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-14">
        <div className="rounded-3xl border border-blue-100 bg-gradient-to-br from-blue-50 to-white p-6 sm:p-8 shadow-sm">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white border border-blue-200 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-blue-700 mb-3">
            <Heart size={11} className="text-red-500 fill-red-500" /> Honest Note from Founder
          </span>
          <h3 className="text-xl font-black text-slate-900">
            Students ke liye banaya gaya ek simple aur bharosemand platform
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
            Mera naam <span className="font-black text-slate-900">Shanu Sharma</span> hai. Bahut students mehnge courses aur messy apps ki wajah se sahi practice nahi kar paate. SoniLearn ka maqsad simple hai — kam keemat (₹49/month) me clean, accurate aur bilingual exam practice dena. Agar koi bhi sawal galat lage ya madad chahiye ho, seedha email ya WhatsApp par bata sakte ho.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-bold">
            <a
              href="mailto:supportsonilearn@gmail.com"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-slate-700 hover:border-blue-400 transition"
            >
              <Mail size={14} className="text-blue-600" /> supportsonilearn@gmail.com
            </a>
            <Link
              href="/contact"
              className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-slate-700 hover:border-blue-400 transition"
            >
              Contact &amp; Support Page →
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <h2 className="text-2xl font-black text-slate-900 text-center mb-6">
          Aksar Pooche Jaane Wale Sawal (FAQ)
        </h2>
        <div className="space-y-3">
          {FAQS.map((item) => (
            <div
              key={item.q}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <h3 className="text-sm font-black text-slate-900">{item.q}</h3>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 leading-relaxed font-medium">
                {item.a}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200/80 py-8 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-4">
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <a
              href="https://www.instagram.com/sonilearn.in/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
              className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-pink-600 flex items-center justify-center hover:bg-pink-50 transition"
            >
              <Instagram size={16} />
            </a>
            <a
              href="https://www.facebook.com/sonilearn.official"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
              className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-blue-600 flex items-center justify-center hover:bg-blue-50 transition"
            >
              <Facebook size={16} />
            </a>
            <a
              href="https://www.youtube.com/@sonilearnin"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
              className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-red-600 flex items-center justify-center hover:bg-red-50 transition"
            >
              <Youtube size={16} />
            </a>
            <a
              href="https://www.linkedin.com/in/shanu-sharma-9a4950432/"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="LinkedIn"
              className="w-9 h-9 rounded-xl bg-slate-50 border border-slate-200 text-blue-700 flex items-center justify-center hover:bg-sky-50 transition"
            >
              <Linkedin size={16} />
            </a>
          </div>

          <nav className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-bold text-slate-500">
            <Link href="/terms" className="hover:text-blue-600">Terms &amp; Conditions</Link>
            <Link href="/privacy" className="hover:text-blue-600">Privacy Policy</Link>
            <Link href="/refund" className="hover:text-blue-600">Refund Policy</Link>
            <Link href="/contact" className="hover:text-blue-600">Contact Us</Link>
          </nav>

          <p className="text-[11px] font-bold text-slate-400">
            © {new Date().getFullYear()} SoniLearn · Built by Shanu Sharma
          </p>
        </div>
      </footer>

      <WhatsAppButton />
    </div>
  );
}
