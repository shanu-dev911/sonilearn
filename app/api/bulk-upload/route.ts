import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Seed endpoint disabled in production. Use /admin/bulk-upload instead." },
    { status: 403 }
  );
}
