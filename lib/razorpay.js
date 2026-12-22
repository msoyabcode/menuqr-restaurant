// Razorpay ka official package
import Razorpay from "razorpay";

// Razorpay se baat karne wala object banao, jab zaroorat ho tabhi
export function getRazorpay() {
  // keys .env.local (live par Vercel) se aati hain
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  // keys na milein to turant saaf error
  if (!keyId || !keySecret) {
    throw new Error("Razorpay keys are missing in .env.local");
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}