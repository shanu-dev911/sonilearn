import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Test endpoint disabled in production." },
    { status: 403 }
  );
}
