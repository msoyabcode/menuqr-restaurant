// signature banane aur milaane ke liye (Node ka apna)
import crypto from "crypto";
// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// galat _id pehchanne ke liye
import mongoose from "mongoose";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// order ka model
import Order from "@/models/Order";

// payment ke baad browser ye API chalayega
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // browser se aayi teen cheezein
    const { orderId, razorpayPaymentId, razorpaySignature } = await request.json();

    // teeno sahi shape mein hone chahiye
    if (
      !mongoose.isValidObjectId(orderId) ||
      typeof razorpayPaymentId !== "string" ||
      typeof razorpaySignature !== "string"
    ) {
      return NextResponse.json({ error: "Invalid payment details" }, { status: 400 });
    }

    // hamara order dhundho
    const order = await Order.findById(orderId);

    // order na ho, ya uska Razorpay order bana hi nahi, to 404
    if (!order || !order.razorpayOrderId) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // pehle se paid hai to wahi order wapas, dobara verify karna theek hai
    if (order.paymentStatus === "paid") {
      return NextResponse.json(order);
    }

    // secret chaabi na mile to turant error
    const secret = process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      throw new Error("RAZORPAY_KEY_SECRET is missing in .env.local");
    }

    // signature server par banao: hamare database wali razorpayOrderId, browser wali nahi
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${order.razorpayOrderId}|${razorpayPaymentId}`)
      .digest("hex");

    // dono signature ko bytes mein badlo aur safe tareeke se milao
    const expected = Buffer.from(expectedSignature);
    const received = Buffer.from(razorpaySignature);
    const isValid =
      expected.length === received.length &&
      crypto.timingSafeEqual(expected, received);

    // signature nahi mila to payment nakli ya galat
    if (!isValid) {
      return NextResponse.json(
        { error: "Payment verification failed" },
        { status: 400 }
      );
    }

    // sahi hai: order ko paid karo, lekin sirf agar abhi pending hai
    const paidOrder = await Order.findOneAndUpdate(
      { _id: order._id, paymentStatus: "pending" },
      {
        paymentStatus: "paid",
        razorpayPaymentId,
        paidAt: new Date(),
      },
      { new: true }
    );

    // koi aur request pehle hi paid kar chuki ho to taaza order lo
    return NextResponse.json(paidOrder || (await Order.findById(order._id)));
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not verify payment" }, { status: 500 });
  }
}