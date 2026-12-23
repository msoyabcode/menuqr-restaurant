"use client";

// state, effect aur function yaad rakhne ke liye
import { useState, useEffect, useCallback } from "react";
// page badalne ka sahi tareeka
import Link from "next/link";
// phone mein save ki hui ids padhne aur hatane ke helper
import { getTrackedOrderIds, removeTrackedOrders } from "@/lib/trackedOrder";

// kitne milisecond baad orders dobara maangne hain (5 second)
const POLL_INTERVAL_MS = 5000;

// har status ka customer ko dikhne wala naam aur rang
const STATUS_STYLES = {
  placed: { label: "Received", className: "bg-orange-50 text-orange-700" },
  preparing: { label: "Preparing", className: "bg-amber-50 text-amber-800" },
  ready: { label: "Ready", className: "bg-green-50 text-green-700" },
  served: { label: "Served", className: "bg-gray-100 text-gray-600" },
};

// order kitne der pehle aaya, text mein
function timeAgo(isoTime) {
  const minutes = Math.floor((Date.now() - new Date(isoTime).getTime()) / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  return `${Math.floor(minutes / 60)} h ago`;
}

// page se restaurant ka slug, naam aur table number aate hain
export default function MyOrdersList({ restaurantSlug, restaurantName, tableNo }) {
  // server se aaye khule orders
  const [orders, setOrders] = useState([]);
  // pehli baar load ho raha hai ya nahi
  const [isLoading, setIsLoading] = useState(true);
  // server se baat nahi ho pa rahi to true
  const [hasConnectionError, setHasConnectionError] = useState(false);
  // staff ne table clear kar di ho to true
  const [wasTableCleared, setWasTableCleared] = useState(false);

  // phone ki ids se orders maangne wala function
  const loadOrders = useCallback(async () => {
    // phone mein save ki hui ids, har baar taaza padho
    const ids = getTrackedOrderIds(restaurantSlug, tableNo);

    // koi id nahi (naya customer) to server se kuch maangna hi nahi
    if (ids.length === 0) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    try {
      // in ids ke orders maango
      const res = await fetch(
        `/api/my-orders?restaurant=${encodeURIComponent(restaurantSlug)}&ids=${ids.join(",")}`,
        { cache: "no-store" }
      );

      // server ne error diya to catch mein bhejo
      if (!res.ok) throw new Error("Could not load orders");

      // jawab padho
      const data = await res.json();
      setOrders(data.orders);
      setHasConnectionError(false);

      // jo ids band ho chuki hain unhe phone se hata do
      if (data.closedIds.length > 0) {
        removeTrackedOrders(restaurantSlug, tableNo, data.closedIds);
        // koi khula order nahi bacha to matlab table clear ho gayi
        if (data.orders.length === 0) setWasTableCleared(true);
      }
    } catch (error) {
      // internet ya server band
      setHasConnectionError(true);
    } finally {
      // pehli loading khatam
      setIsLoading(false);
    }
  }, [restaurantSlug, tableNo]);

  // page khulte hi orders lao, phir har 5 second mein dobara
  useEffect(() => {
    // pehli baar turant
    loadOrders();
    // har 5 second mein dohrao
    const timerId = setInterval(loadOrders, POLL_INTERVAL_MS);
    // page band ho to timer rok do
    return () => clearInterval(timerId);
  }, [loadOrders]);

  // sab orders ka total, bill ke andaze ke liye
  const totalSoFar = orders.reduce((sum, o) => sum + o.total, 0);

  // menu par wapas jaane ka link
  const menuLink = `/r/${restaurantSlug}/t/${tableNo}`;

  return (
    // poora page, light grey background
    <div className="min-h-screen bg-gray-100 pb-8">
      {/* upar ka orange header */}
      <header className="rounded-b-3xl bg-gradient-to-br from-orange-600 to-orange-400 px-4 pb-10 pt-5 text-white">
        <div className="mx-auto max-w-xl">
          {/* restaurant aur table */}
          <p className="text-xs opacity-90">
            {restaurantName} · Table {tableNo}
          </p>
          {/* page ka title */}
          <h1 className="mt-1 text-2xl font-extrabold">My orders</h1>
        </div>
      </header>

      {/* neeche ke cards, -mt-5 se header ke upar thode chadhe hue */}
      <main className="mx-auto -mt-5 max-w-xl space-y-3 px-4">
        {isLoading ? (
          // pehli baar load ho raha hai
          <p className="py-10 text-center text-gray-500">Loading your orders...</p>
        ) : orders.length === 0 ? (
          // koi order nahi: table clear hui ho to thank you, warna "No orders yet"
          <div className="rounded-2xl bg-white p-6 text-center shadow">
            <p className="text-lg font-bold text-gray-900">
              {wasTableCleared ? "Table cleared" : "No orders yet"}
            </p>
            <p className="mt-1 text-sm text-gray-500">
              {wasTableCleared
                ? "Thank you for visiting! Scan the QR again to order."
                : "Your orders will show up here."}
            </p>
          </div>
        ) : (
          <>
            {/* ab tak ka total */}
            <div className="flex items-center justify-between rounded-2xl bg-white p-4 shadow">
              <div>
                <p className="text-xs text-gray-500">Your total so far</p>
                <p className="text-xl font-extrabold text-gray-900">₹{totalSoFar}</p>
              </div>
              <p className="text-sm text-gray-500">
                {orders.length} {orders.length === 1 ? "order" : "orders"}
              </p>
            </div>

            {/* har order ka card, dabane par uska tracking page */}
            {orders.map((order) => {
              // is order ka status ka naam aur rang
              const status = STATUS_STYLES[order.status];
              // poori id lambi hoti hai, isliye aakhri 6 akshar bade karke order number
              const orderNumber = order.id.slice(-6).toUpperCase();

              return (
                <Link
                  key={order.id}
                  href={`/order/${order.id}`}
                  className="block rounded-2xl bg-white p-4 shadow"
                >
                  {/* upar ki row: order number aur status */}
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-bold text-gray-900">Order #{orderNumber}</p>
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
                    >
                      {status.label}
                    </span>
                  </div>

                  {/* items ka chhota saar, lamba ho to do line par kat jaye */}
                  <p className="mt-1 line-clamp-2 text-sm text-gray-600">
                    {order.items.map((i) => `${i.qty} × ${i.name}`).join(", ")}
                  </p>

                  {/* neeche ki row: kitne der pehle aur total */}
                  <div className="mt-2 flex items-center justify-between text-sm">
                    <span className="text-gray-500">{timeAgo(order.createdAt)}</span>
                    <span className="font-bold text-gray-900">₹{order.total}</span>
                  </div>
                </Link>
              );
            })}
          </>
        )}

        {/* internet toote to chhota message, list wahi dikhti rahe */}
        {hasConnectionError && (
          <p className="text-center text-xs text-red-600">
            Connection lost, retrying...
          </p>
        )}

        {/* menu par wapas jaane ka button */}
        <Link
          href={menuLink}
          className="block rounded-2xl bg-orange-600 py-4 text-center font-bold text-white"
        >
          Order more
        </Link>
      </main>
    </div>
  );
}