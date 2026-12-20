import { collection, getDocs, limit, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase-client";

export type FreeQuotaKey = "daily" | "pyq" | "current-affairs";

export const FREE_DAILY_LIMITS: Record<FreeQuotaKey, number> = {
  daily: 1,
  pyq: 1,
  "current-affairs": 1,
};

function getTodayDateKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getLocalKey(uid: string, mode: FreeQuotaKey): string {
  return `sl_free_used_${uid}_${mode}_${getTodayDateKey()}`;
}

function readLocalCount(uid: string, mode: FreeQuotaKey): number {
  if (typeof window === "undefined") return 0;
  try {
    const raw = window.localStorage.getItem(getLocalKey(uid, mode));
    const parsed = Number(raw || "0");
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

export function recordFreeAttemptUsed(uid: string, mode: FreeQuotaKey): void {
  if (typeof window === "undefined" || !uid || uid === "guest") return;
  try {
    const key = getLocalKey(uid, mode);
    const next = readLocalCount(uid, mode) + 1;
    window.localStorage.setItem(key, String(next));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function isCreatedToday(createdAt: unknown): boolean {
  if (!createdAt) return false;
  let date: Date | null = null;
  if (typeof (createdAt as any)?.toDate === "function") {
    date = (createdAt as any).toDate();
  } else if (typeof createdAt === "string") {
    const parsed = new Date(createdAt);
    date = isNaN(parsed.getTime()) ? null : parsed;
  } else if (typeof (createdAt as any)?.seconds === "number") {
    date = new Date((createdAt as any).seconds * 1000);
  }
  if (!date) return false;
  const now = new Date();
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

/**
 * Counts how many attempts of a given test mode a user has completed today.
 * Combines Firestore `exam_results` with immediate localStorage tracking so
 * limits stay accurate right after submitting without composite DB indexes.
 */
export async function getTodayAttemptsCount(
  uid: string,
  mode: FreeQuotaKey
): Promise<number> {
  const localCount = readLocalCount(uid, mode);
  if (!uid || uid === "guest") return localCount;

  try {
    const snap = await getDocs(
      query(
        collection(db, "exam_results"),
        where("userId", "==", uid),
        limit(100)
      )
    );

    let dbCount = 0;
    snap.forEach((docSnap) => {
      const data = docSnap.data();
      if (!isCreatedToday(data.createdAt)) return;

      const docMode = String(data.mode || "").trim().toLowerCase();
      if (mode === "daily") {
        // Older daily challenge rows didn't store `mode`
        if (!docMode || docMode === "daily" || docMode === "daily-challenge") {
          dbCount += 1;
        }
      } else if (docMode === mode) {
        dbCount += 1;
      }
    });

    return Math.max(localCount, dbCount);
  } catch (err) {
    console.error("Failed to check daily free usage:", err);
    return localCount;
  }
}

export async function canUseFreeQuota(
  uid: string,
  mode: FreeQuotaKey
): Promise<{ allowed: boolean; used: number; limit: number }> {
  const maxAllowed = FREE_DAILY_LIMITS[mode];
  const used = await getTodayAttemptsCount(uid, mode);
  return { allowed: used < maxAllowed, used, limit: maxAllowed };
}
