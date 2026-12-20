import { NextResponse } from "next/server";
import crypto from "crypto";
import Razorpay from "razorpay";
import { getDb } from "@/lib/firebase-admin";
import { FieldValue } from "firebase-admin/firestore";

const MS_PER_DAY = 1000 * 60 * 60 * 24;
const PLAN_DETAILS = {
  MONTHLY: { validityDays: 30, commission: 10, price: 49 },
  QUARTERLY: { validityDays: 90, commission: 20, price: 129 },
  YEARLY: { validityDays: 365, commission: 50, price: 499 },
} as const;
type PlanType = keyof typeof PLAN_DETAILS;

function isValidSignature(orderId: string, paymentId: string, signature: string, secret: string): boolean {
  const expectedHex = crypto
    .createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  const expectedBuf = Buffer.from(expectedHex, "utf8");
  const receivedBuf = Buffer.from(signature, "utf8");
  if (expectedBuf.length !== receivedBuf.length) return false;
  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      userId,
      referralCode,
    } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature || !userId) {
      return NextResponse.json({ success: false, error: "Missing payment verification fields" }, { status: 400 });
    }

    const keyId = (
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID
    )?.trim();
    const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

    if (!keyId || !keySecret) {
      return NextResponse.json({ success: false, error: "Server payment configuration missing" }, { status: 500 });
    }

    // 1. Constant-time signature verification
    if (!isValidSignature(String(razorpay_order_id), String(razorpay_payment_id), String(razorpay_signature), keySecret)) {
      console.error("Payment signature mismatch — possible tampering attempt.");
      return NextResponse.json(
        { success: false, error: "Payment verification failed" },
        { status: 400 }
      );
    }

    // 2. Fetch authoritative order details from Razorpay (never trust client-sent planType or amountPaid!)
    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.fetch(String(razorpay_order_id));
    const notes = (order?.notes || {}) as Record<string, string | number | undefined>;

    const orderUserId = String(notes.userId || "");
    if (orderUserId && orderUserId !== String(userId)) {
      return NextResponse.json({ success: false, error: "Order does not belong to this user" }, { status: 403 });
    }

    const rawPlan = String(notes.planType || "MONTHLY");
    const savedPlanType: PlanType =
      rawPlan === "QUARTERLY" || rawPlan === "YEARLY" ? rawPlan : "MONTHLY";
    const { validityDays, commission } = PLAN_DETAILS[savedPlanType];
    const verifiedAmountInr = Math.round(Number(order.amount || 0) / 100);

    // 3. Process atomically in Firestore with idempotency guard
    const db = getDb();
    const now = new Date();
    const buyerRef = db.collection("users").doc(String(userId));
    const buyerSnap = await buyerRef.get();
    const buyerData = buyerSnap.data() || {};

    if (buyerData.lastPaymentId === String(razorpay_payment_id)) {
      return NextResponse.json({ success: true, message: "Payment already verified" });
    }

    const premiumExpiresAt = new Date(now.getTime() + validityDays * MS_PER_DAY).toISOString();

    await buyerRef.set(
      {
        isPremium: true,
        premiumSince: now.toISOString(),
        premiumExpiresAt,
        lastPaymentId: String(razorpay_payment_id),
        lastOrderId: String(razorpay_order_id),
        planType: savedPlanType,
        amountPaid: verifiedAmountInr,
        updatedAt: now.toISOString(),
      },
      { merge: true }
    );

    // 4. Process plan-based referrer commission (only on first verified paid conversion)
    const codeToReward = String(
      notes.referralCode || referralCode || buyerData.referredBy || ""
    ).trim().toUpperCase();

    if (codeToReward && !buyerData.referralRewarded) {
      const referrersQuery = await db
        .collection("users")
        .where("referralCode", "==", codeToReward)
        .limit(1)
        .get();

      if (!referrersQuery.empty) {
        const referrerDoc = referrersQuery.docs[0];
        const referrerId = referrerDoc.id;

        if (referrerId !== String(userId)) {
          const referrerRef = db.collection("users").doc(referrerId);

          await db.runTransaction(async (transaction) => {
            transaction.update(referrerRef, {
              walletBalance: FieldValue.increment(commission),
              totalReferralEarnings: FieldValue.increment(commission),
              successfulReferralsCount: FieldValue.increment(1),
              updatedAt: now.toISOString(),
            });

            transaction.update(buyerRef, {
              referralRewarded: true,
              rewardedReferrerId: referrerId,
            });

            const auditRef = db.collection("referral_transactions").doc();
            transaction.set(auditRef, {
              referrerId,
              buyerId: String(userId),
              buyerName: buyerData.name || "Student",
              referralCode: codeToReward,
              commissionAmount: commission,
              paymentId: String(razorpay_payment_id),
              orderId: String(razorpay_order_id),
              createdAt: now.toISOString(),
            });
          });
        }
      }
    }

    return NextResponse.json({ success: true, message: "Payment verified, premium activated" });
  } catch (error: any) {
    console.error("Payment Verification Error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Verification failed" },
      { status: 500 }
    );
  }
}
