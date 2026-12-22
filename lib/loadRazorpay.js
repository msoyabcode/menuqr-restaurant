// Razorpay ke payment window ka script
const CHECKOUT_URL = "https://checkout.razorpay.com/v1/checkout.js";

// script browser mein load karo, ho gaya to true, na ho paye to false
export function loadRazorpay() {
  return new Promise((resolve) => {
    // ye sirf browser mein chalta hai
    if (typeof window === "undefined") return resolve(false);

    // pehle se load hai to dobara nahi
    if (window.Razorpay) return resolve(true);

    // naya script tag banao
    const script = document.createElement("script");
    script.src = CHECKOUT_URL;
    // load ho gaya
    script.onload = () => resolve(true);
    // internet na ho ya script na aaye
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}