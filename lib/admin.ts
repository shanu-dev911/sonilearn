export const ADMIN_EMAILS = [
  "supportsonilearn@gmail.com",
  "shanusharma@gmail.com",
  "admin@sonilearn.in",
] as const;

export function isAdminEmail(email: string | null | undefined): boolean {
  if (!email) return false;
  const normalized = email.trim().toLowerCase();
  return ADMIN_EMAILS.some((admin) => admin.toLowerCase() === normalized);
}
