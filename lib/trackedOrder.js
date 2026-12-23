// server ke rules wala hi time, ek jagah se
import { ORDER_MAX_AGE_MS } from "@/lib/tableRules";

// order ki yaad kitni der rakhni hai
const MAX_AGE_MS = ORDER_MAX_AGE_MS;

// localStorage ke naam ka pehla hissa, purana wahi rakha taaki purani save ki hui id bhi mile
const KEY_PREFIX = "menuqr:lastOrder";

 
// ek table ke liye zyada se zyada kitne orders yaad rakhne hain
const MAX_ORDERS = 10;

// restaurant aur table se ek unique naam banao, jaise menuqr:lastOrder:spice-route:5
const makeKey = (restaurantSlug, tableNo) =>
  `${KEY_PREFIX}:${restaurantSlug}:${tableNo}`;

// browser se orders ki list padho, purana format (ek order) aur naya (list) dono chalte hain
function readList(key) {
  // browser se text padho
  const raw = localStorage.getItem(key);
  if (!raw) return [];

  // text ko wapas object mein badlo
  const saved = JSON.parse(raw);

  // naya format: {orders: [...]}, purana format: {id, savedAt}
  const list = Array.isArray(saved.orders)
    ? saved.orders
    : saved.id
    ? [{ id: saved.id, savedAt: saved.savedAt }]
    : [];

  // sahi shape ke aur 6 ghante se naye orders hi rakho
  return list.filter(
    (o) =>
      o && typeof o.id === "string" && Date.now() - o.savedAt <= MAX_AGE_MS
  );
}

// naya order paid hone par uski id list mein sabse upar jodo
export function saveTrackedOrder(restaurantSlug, tableNo, orderId) {
  try {
    const key = makeKey(restaurantSlug, tableNo);
    // purani list, aur is id ko hata do taaki dobara na judi
    const list = readList(key).filter((o) => o.id !== orderId);
    // sabse upar naya order
    list.unshift({ id: orderId, savedAt: Date.now() });
    // zyada se zyada 10 orders rakho
    localStorage.setItem(
      key,
      JSON.stringify({ orders: list.slice(0, MAX_ORDERS) })
    );
  } catch (error) {
    // browser ne storage rok rakha ho (private mode) to chupchap chhod do
  }
}

// menu khulne par is table ke saare yaad rakhe hue orders ki ids, naya pehle
export function getTrackedOrderIds(restaurantSlug, tableNo) {
  try {
    const key = makeKey(restaurantSlug, tableNo);
    const list = readList(key);

    // purane hata ke saaf list wapas save karo, khali ho to key hi hata do
    if (list.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify({ orders: list }));
    }

    return list.map((o) => o.id);
  } catch (error) {
    // kuch bhi gadbad ho to khali list
    return [];
  }
}

// kuch ids list se hatao (jaise table clear ho gayi), baaki bachi ids wapas do
export function removeTrackedOrders(restaurantSlug, tableNo, idsToRemove) {
  try {
    const key = makeKey(restaurantSlug, tableNo);
    // hatane wali ids ko chhodke baaki
    const list = readList(key).filter((o) => !idsToRemove.includes(o.id));

    if (list.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify({ orders: list }));
    }

    return list.map((o) => o.id);
  } catch (error) {
    return [];
  }
}