import {
  EXAM_HARD_SUBJECTS,
  EXAM_SUBJECTS,
} from "@/lib/examSubjects";

export const ALL_VIDEO_EXAMS: string[] = [
  "SSC CGL",
  "SSC CHSL",
  "SSC MTS",
  "SSC GD",
  "SSC CPO",
  "SSC Stenographer",
  "SSC JE",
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

// Legacy video exam tags mapped strictly to the exams they actually cover
const LEGACY_EXAM_ALIASES: Record<string, string[]> = {
  "railway (ntpc/group d)": ["rrb ntpc", "rrb group d"],
  "railway ntpc/group d": ["rrb ntpc", "rrb group d"],
};

export function normalizeExamKey(value: unknown): string {
  if (typeof value !== "string") return "";
  return value.trim().toLowerCase().replace(/_/g, " ").replace(/\s+/g, " ");
}

export function hasSelectedExam(targetExam: unknown): boolean {
  const key = normalizeExamKey(targetExam);
  return key.length > 0 && key !== "not set" && key !== "all" && key !== "all exams";
}

/**
 * Strictly checks whether a video belongs to a student's selected target exam.
 * - "SSC CGL" matches ONLY "SSC CGL" (never "SSC GD" or "SSC CHSL").
 * - "SSC GD" matches ONLY "SSC GD".
 * - Legacy combined tag "Railway (NTPC/Group D)" matches "RRB NTPC" and "RRB Group D" only.
 */
export function doesVideoMatchExam(videoExam: string, targetExam: string): boolean {
  const targetKey = normalizeExamKey(targetExam);
  const videoKey = normalizeExamKey(videoExam);

  if (!targetKey || !videoKey) return false;
  if (videoKey === targetKey) return true;

  const aliasedTargets = LEGACY_EXAM_ALIASES[videoKey];
  if (aliasedTargets && aliasedTargets.includes(targetKey)) {
    return true;
  }

  return false;
}

export function getSubjectsForVideoExam(exam: string): string[] {
  const configured = EXAM_SUBJECTS[exam];
  const core = EXAM_HARD_SUBJECTS[exam] ?? [];
  const defaults = exam.startsWith("SSC")
    ? ["Maths", "Reasoning", "GK & GS", "English", "Hindi / English", "Current Affairs"]
    : ["Maths", "Reasoning", "General Science", "GK & GS", "Current Affairs"];

  return Array.from(new Set([...(configured ?? []), ...core, ...defaults]));
}

export function extractYoutubeId(value: unknown): string | null {
  if (typeof value !== "string") return null;

  const input = value.trim();
  if (/^[\w-]{11}$/.test(input)) return input;

  try {
    const url = new URL(input.startsWith("http") ? input : `https://${input}`);
    const hostname = url.hostname.replace(/^www\./, "").toLowerCase();
    if (!["youtube.com", "m.youtube.com", "youtube-nocookie.com", "youtu.be"].includes(hostname)) {
      return null;
    }

    const pathParts = url.pathname.split("/").filter(Boolean);
    const id =
      hostname === "youtu.be"
        ? pathParts[0]
        : url.searchParams.get("v") ||
          (["embed", "shorts", "live", "v"].includes(pathParts[0]) ? pathParts[1] : null);

    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}
