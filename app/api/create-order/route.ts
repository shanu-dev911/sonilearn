import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import { getDb } from "@/lib/firebase-admin";

const DISCOUNT_PERCENT = 10;
const PLANS = {
  MONTHLY: { price: 49, validityDays: 30 },
  QUARTERLY: { price: 129, validityDays: 90 },
  YEARLY: { price: 499, validityDays: 365 },
} as const;

type PlanType = keyof typeof PLANS;

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, userName, userEmail, planType, referralCode } = body;

    if (!userId) {
      return NextResponse.json(
        { success: false, error: "Missing userId" },
        { status: 400 }
      );
    }

    const key_id = (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID
    )?.trim();
    const key_secret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!key_id || !key_secret) {
      console.error("❌ CRITICAL ERROR: Razorpay keys missing in Vercel Environment Variables!");
      return NextResponse.json(
        { success: false, error: "Server configuration issue: Razorpay keys missing." },
        { status: 500 }
      );
    }

    // Authoritative server-side plan pricing (never trust client-sent amount!)
    const resolvedPlan: PlanType =
      planType === "QUARTERLY" || planType === "YEARLY" ? planType : "MONTHLY";
    const plan = PLANS[resolvedPlan];

    // Verify referral discount strictly on the server
    let appliedReferral = "";
    const candidateCode = String(referralCode || "").trim().toUpperCase();
    if (candidateCode) {
      try {
        const db = getDb();
        const refSnap = await db
          .collection("users")
          .where("referralCode", "==", candidateCode)
          .limit(1)
          .get();

        if (!refSnap.empty && refSnap.docs[0].id !== String(userId)) {
          appliedReferral = candidateCode;
        }
      } catch (err) {
        console.error("Server referral validation error:", err);
      }
    }

    const serverAmountInr = appliedReferral
      ? Math.round(plan.price * (1 - DISCOUNT_PERCENT / 100))
      : plan.price;

    const razorpay = new Razorpay({
      key_id,
      key_secret,
    });

    // Safely trim receipt to stay well within Razorpay's 40-character limit
    const safeUserId = String(userId).replace(/[^a-zA-Z0-9]/g, "").slice(0, 10);
    const options = {
      amount: serverAmountInr * 100,
      currency: "INR",
      receipt: `rcpt_${safeUserId}_${Date.now().toString().slice(-8)}`,
      notes: {
        userId: String(userId),
        userName: userName || "Student",
        userEmail: userEmail || "",
        planType: resolvedPlan,
        validityDays: String(plan.validityDays),
        expectedAmountInr: String(serverAmountInr),
        referralCode: appliedReferral,
      },
    };

    const order = await razorpay.orders.create(options);

    return NextResponse.json({
      success: true,
      order,
      serverAmountInr,
      planType: resolvedPlan,
    });
  } catch (error: any) {
    console.error("❌ Razorpay Order Creation Error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.description || error?.message || "Failed to create order",
      },
      { status: 500 }
    );
  }
}
