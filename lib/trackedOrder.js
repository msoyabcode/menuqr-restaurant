// localStorage ke naam ka pehla hissa, taaki MenuQR ka data alag pehchana jaye
const KEY_PREFIX = "menuqr:lastOrder";

// order ki yaad kitni der rakhni hai: 6 ghante (milisecond mein)
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

// restaurant aur table se ek unique naam banao, jaise menuqr:lastOrder:spice-route:5
const makeKey = (restaurantSlug, tableNo) =>
  `${KEY_PREFIX}:${restaurantSlug}:${tableNo}`;

// order place hone par uski id browser mein save karo
export function saveTrackedOrder(restaurantSlug, tableNo, orderId) {
  try {
    // id aur abhi ka time, dono JSON text mein badalke rakho
    localStorage.setItem(
      makeKey(restaurantSlug, tableNo),
      JSON.stringify({ id: orderId, savedAt: Date.now() })
    );
  } catch (error) {
    // browser ne storage rok rakha ho (private mode) to chupchap chhod do, app na tute
  }
}

// menu khulne par save ki hui order ki jankari padho, na ho ya purani ho to null
export function getTrackedOrder(restaurantSlug, tableNo) {
  try {
    // is restaurant aur table ka naam
    const key = makeKey(restaurantSlug, tableNo);
    // browser se text padho
    const raw = localStorage.getItem(key);
    // kuch save nahi hai
    if (!raw) return null;

    // text ko wapas object mein badlo
    const saved = JSON.parse(raw);

    // 6 ghante se purani ho to hata do aur null
    if (Date.now() - saved.savedAt > MAX_AGE_MS) {
      localStorage.removeItem(key);
      return null;
    }

    // saved order wapas do
    return saved;
  } catch (error) {
    // kuch bhi gadbad ho to null, app na tute
    return null;
  }
}