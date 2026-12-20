/**
 * Runtime question quality gate & normalization utilities.
 * Protects students from unanswerable figure-without-image questions,
 * duplicate options, missing answers, duplicate questions, and exam-tag mismatches.
 */

const UNANSWERABLE_VISUAL_RE =
  /(answer figure|question figure|given figure|figure is hidden|embedded figure|paper is folded|folded and cut|complete the pattern|venn diagram shown|shown in the diagram|given diagram|given bar graph|pie chart shown|table given below|following graph|given matrices|from matrix i|matrix i rows\/columns|mirror is placed on the line|mirror is held on the line)/i;

export function normalizeTextKey(value: unknown): string {
  return String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

export function stripHtmlTags(value: unknown): string {
  return String(value ?? "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/?(?:u|b|i|p|div|span|strong|em|sub|sup)\b[^>]*>/gi, "")
    .trim();
}

export function hasDistinctOptions(options: string[]): boolean {
  if (!Array.isArray(options) || options.length !== 4) return false;
  const normalized = options.map((opt) => normalizeTextKey(opt));
  if (normalized.some((opt) => !opt)) return false;
  return new Set(normalized).size === 4;
}

export function isUnanswerableWithoutImage(data: Record<string, any>): boolean {
  const hasImage = Boolean(
    data.imageUrl || data.image || data.questionImage || data.figureUrl
  );
  if (hasImage) return false;

  const qEn = String(
    data.questionEn || data.questionText || data.question || ""
  ).trim();
  if (!qEn) return true;

  // Keep inline ASCII/pipe matrices like "| 3 | 4 | 12 |"
  if (/\|.+\|.+\|/.test(qEn)) return false;

  return UNANSWERABLE_VISUAL_RE.test(qEn);
}

/**
 * Full runtime quality check for any Firestore question document.
 */
export function isQualityQuestion(
  data: Record<string, any>,
  options: string[],
  resolvedAnswer: string
): boolean {
  if (isUnanswerableWithoutImage(data)) return false;
  if (!hasDistinctOptions(options)) return false;
  if (!resolvedAnswer || !options.includes(resolvedAnswer)) return false;
  return true;
}

/**
 * Removes duplicate questions from a quiz array while preserving order.
 */
export function dedupeByQuestionText<T extends { questionEn?: string; question?: string }>(
  items: T[]
): T[] {
  const seen = new Set<string>();
  const unique: T[] = [];

  for (const item of items) {
    const key = normalizeTextKey(item.questionEn || item.question || "");
    if (!key || seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }

  return unique;
}

/**
 * Expands a user's targetExam into all matching Firestore `exam` tags.
 * Fixes the critical mismatch where "RRB Ministerial & Isolated" returned 0 questions
 * despite 1,806 questions stored under "RRB_Ministerial" and "RRB_Ministerial_Isolated".
 */
export function expandExamFilters(exam: string): string[] {
  const cleaned = exam.trim();
  const underscored = cleaned.replace(/\s+/g, "_");
  const variants = new Set<string>([
    cleaned,
    underscored,
    underscored.toUpperCase(),
    underscored.toLowerCase(),
  ]);

  const lower = cleaned.toLowerCase();
  if (lower === "rrb ministerial & isolated") {
    variants.add("RRB_Ministerial_Isolated");
    variants.add("RRB_Ministerial");
    variants.add("RRB Ministerial Isolated");
    variants.add("RRB Ministerial");
  } else if (lower === "ssc cgl") {
    variants.add("SSC_CGL_2026");
  } else if (lower === "ssc cpo") {
    variants.add("SSC_CPO_2026");
  }

  // Firestore `in` supports up to 30 values
  return Array.from(variants).slice(0, 30);
}

/**
 * Maps messy/duplicate Firestore subject names into clean canonical labels.
 */
export function canonicalSubjectName(raw: unknown): string {
  const value = String(raw ?? "").trim();
  if (!value) return "General";
  const key = value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

  if (
    [
      "math",
      "maths",
      "mathematics",
      "general mathematics",
      "generalmathematics",
      "quantitative aptitude",
      "elementary mathematics",
      "numerical aptitude",
      "numerical and mathematical ability",
    ].includes(key)
  ) {
    return "Mathematics";
  }

  if (
    [
      "reasoning",
      "general intelligence",
      "general intelligence reasoning",
      "general intelligence and reasoning",
      "reasoning ability and problem solving",
    ].includes(key)
  ) {
    return "Reasoning";
  }

  if (
    [
      "gk",
      "general knowledge",
      "general awareness",
      "general knowledge awareness",
      "general knowledge and general awareness",
      "general science general awareness",
    ].includes(key)
  ) {
    return "General Awareness";
  }

  if (
    [
      "english",
      "english language",
      "english comprehension",
      "english language comprehension",
      "english language and comprehension",
      "general english",
      "general english comprehension",
    ].includes(key)
  ) {
    return "English";
  }

  if (key === "general science") return "General Science";
  if (key === "current affairs") return "Current Affairs";
  if (key === "general hindi" || key === "hindi") return "Hindi";
  if (key === "basic science engineering" || key === "basic science and engineering") {
    return "Basic Science & Engineering";
  }

  return value;
}
