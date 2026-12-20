"use client";

import { Fragment } from "react";

interface RichQuestionTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders question text that may contain `<u>...</u>` underline markup
 * (used in SSC English sentence-improvement questions) without `dangerouslySetInnerHTML`.
 */
export default function RichQuestionText({ text, className = "" }: RichQuestionTextProps) {
  if (!text) return null;

  const parts = text.split(/(<u>[\s\S]*?<\/u>)/gi);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        const match = part.match(/^<u>([\s\S]*?)<\/u>$/i);
        if (match) {
          return (
            <span
              key={idx}
              className="underline decoration-2 decoration-blue-600 underline-offset-4 font-extrabold"
            >
              {match[1]}
            </span>
          );
        }
        // Strip any stray unsupported HTML tags safely
        const clean = part.replace(/<br\s*\/?>/gi, "\n").replace(/<\/?[a-z][^>]*>/gi, "");
        return <Fragment key={idx}>{clean}</Fragment>;
      })}
    </span>
  );
}
