// signature banane aur milaane ke liye (Node ka apna)
import crypto from "crypto";
// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// order ka model
import Order from "@/models/Order";

// in do events par order paid maana jayega
const PAID_EVENTS = ["payment.captured", "order.paid"];

// Razorpay khud ye route chalayega jab payment ho jaye
export async function POST(request) {
  try {
    // webhook ki secret chaabi, na mile to turant error
    const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!secret) {
      throw new Error("RAZORPAY_WEBHOOK_SECRET is missing");
    }

    // body ko jaise aayi waise (raw text) padho, signature isi par banta hai
    const rawBody = await request.text();
    const receivedSignature = request.headers.get("x-razorpay-signature") || "";

    // signature server par banao
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(rawBody)
      .digest("hex");

    // dono ko safe tareeke se milao
    const expected = Buffer.from(expectedSignature);
    const received = Buffer.from(receivedSignature);
    const isValid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    // signature nahi mila to ye Razorpay ka message nahi hai
    if (!isValid) {
      return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
    }

    // ab body ko object mein badlo
    const body = JSON.parse(rawBody);

    // doosre events (jaise payment.authorized) chhodo, 200 do taaki Razorpay dobara na bheje
    if (!PAID_EVENTS.includes(body.event)) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // message mein se payment ki jankari
    const payment = body.payload?.payment?.entity;
    if (!payment?.order_id || !payment?.id) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // pehle database se connect karo
    await dbConnect();

    // is Razorpay order se juda hamara order dhundho
    const order = await Order.findOne({ razorpayOrderId: payment.order_id });

    // hamara order nahi (shayad doosre project ka hai), chupchap chhodo
    if (!order) {
      return NextResponse.json({ ok: true, ignored: true });
    }

    // saboot: is order ke liye webhook aaya, uska time likh do (jaanchne ke liye)
    await Order.updateOne(
      { _id: order._id },
      { webhookReceivedAt: new Date() }
    );

    // amount aur currency order se milni chahiye, warna paid mat karo
    if (payment.amount !== order.total * 100 || payment.currency !== "INR") {
      console.error("Webhook amount mismatch for order", String(order._id));
      return NextResponse.json({ ok: true, ignored: true });
    }

    // order ko paid karo, lekin sirf agar abhi pending hai (dobara aaye to kuch nahi badlega)
    await Order.findOneAndUpdate(
      { _id: order._id, paymentStatus: "pending" },
      {
        paymentStatus: "paid",
        razorpayPaymentId: payment.id,
        paidAt: new Date(),
      }
    );

    // Razorpay ko batao ki message mil gaya
    return NextResponse.json({ ok: true });
  } catch (error) {
    // asli gadbad (jaise database band) to 500, taaki Razorpay baad mein dobara bheje
    console.error(error);
    return NextResponse.json({ error: "Webhook failed" }, { status: 500 });
  }
}