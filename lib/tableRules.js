// order customer ke phone par kitne der tak khula rahe: 3 ghante (milisecond mein)
export const ORDER_MAX_AGE_MS = 3 * 60 * 60 * 1000;

// order serve hone ke kitne der baad apne aap band maana jaye: 60 minute
export const SERVED_GRACE_MS = 60 * 60 * 1000;

// "khula order" ki query: paid ho, staff ne table clear na ki ho, 3 ghante se purana na ho,
// aur serve hone ke 60 minute se zyada na hue ho
export function openOrderFilter() {
  const now = Date.now();

  return {
    // sirf paid orders
    paymentStatus: "paid",
    // closedAt khali (staff ne clear nahi kiya)
    closedAt: null,
    // 3 ghante se purane nahi
    createdAt: { $gte: new Date(now - ORDER_MAX_AGE_MS) },
    // ya to abhi serve nahi hua, ya serve hue 60 minute se kam hue
    $or: [
      { servedAt: null },
      { servedAt: { $gte: new Date(now - SERVED_GRACE_MS) } },
    ],
  };
}