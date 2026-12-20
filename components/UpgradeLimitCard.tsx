"use client";

import Link from "next/link";
import { CheckCircle2, Crown, Lock, Sparkles } from "lucide-react";

interface UpgradeLimitCardProps {
  title: string;
  description: string;
  highlightBadge?: string;
  primaryCta?: string;
  backHref?: string;
  backLabel?: string;
  onBack?: () => void;
}

export default function UpgradeLimitCard({
  title,
  description,
  highlightBadge,
  primaryCta = "Unlock Full Pass — ₹49/month",
  backHref = "/",
  backLabel = "Back to Dashboard",
  onBack,
}: UpgradeLimitCardProps) {
  return (
    <div className="min-h-screen bg-slate-50/70 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white border border-slate-200/90 rounded-3xl p-6 sm:p-8 shadow-xl text-center space-y-5">
        <div className="w-14 h-14 bg-gradient-to-br from-amber-400 to-orange-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/25">
          <Lock size={26} className="text-white" />
        </div>

        {highlightBadge && (
          <div className="inline-flex items-center gap-1.5 rounded-full bg-rose-50 border border-rose-200 px-3 py-1 text-[11px] font-black text-rose-700">
            <Sparkles size={12} /> {highlightBadge}
          </div>
        )}

        <div>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {title}
          </h1>
          <p className="text-slate-500 text-xs sm:text-sm mt-2 leading-relaxed font-medium">
            {description}
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4 text-left space-y-2">
          <p className="text-[10px] font-black uppercase tracking-wider text-emerald-700">
            Hamesha Free Rahega:
          </p>
          <ul className="space-y-1.5 text-xs font-semibold text-emerald-900">
            <li className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              Rozana 1 Free Daily Test + 1 PYQ + 1 Current Affairs Set
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
              Free Weekly Sunday Live Exam &amp; Exam-Wise Video Classes
            </li>
          </ul>
        </div>

        <div className="space-y-2.5 pt-1">
          <Link
            href="/premium"
            className="w-full h-12 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-black text-sm shadow-md shadow-amber-500/20 flex items-center justify-center gap-2 transition"
          >
            <Crown size={16} /> {primaryCta}
          </Link>

          <p className="text-[10px] font-bold text-slate-400">
            No auto-debit • Razorpay secured • UPI, PhonePe, GPay
          </p>

          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider transition"
            >
              {backLabel}
            </button>
          ) : (
            <Link
              href={backHref}
              className="w-full h-11 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs uppercase tracking-wider flex items-center justify-center transition"
            >
              {backLabel}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
