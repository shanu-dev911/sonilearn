import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(
    { success: false, error: "Endpoint disabled in production for database safety." },
    { status: 403 }
  );
}
