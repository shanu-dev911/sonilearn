import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Deprecated endpoint. Weak topic analysis runs via user-scoped queries on /weak." },
    { status: 410 }
  );
}
