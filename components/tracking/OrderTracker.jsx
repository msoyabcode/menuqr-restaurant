"use client";

// state, timer aur function yaad rakhne ke liye
import { useState, useEffect, useCallback } from "react";
// page badalne ka sahi tareeka
import Link from "next/link";
// order ke 4 steps dikhane wala component
import OrderStatusTimeline from "@/components/tracking/OrderStatusTimeline";
// phone mein save ki hui ids padhne ka helper
import { getTrackedOrderIds } from "@/lib/trackedOrder";

// kitne milisecond baad order dobara maangna hai (5 second)
const POLL_INTERVAL_MS = 5000;

// har status par upar ka bada message
const STATUS_HEADLINES = {
  placed: "Order received",
  preparing: "Your food is being prepared",
  ready: "Your food is ready!",
  served: "Enjoy your meal!",
};

// page se order ki _id aati hai
export default function OrderTracker({ orderId }) {
  // server se aaya order, abhi koi nahi
  const [order, setOrder] = useState(null);
  // pehli baar order aa raha hai ya nahi
  const [isLoading, setIsLoading] = useState(true);
  // kya galat hua: "notFound", "connection" ya khali (sab theek)
  const [loadError, setLoadError] = useState("");
  // is phone mein is table ke kitne orders save hain
  const [savedOrderCount, setSavedOrderCount] = useState(0);

  // order served ho chuka ho to polling ki zaroorat nahi (? se order na ho to bhi error nahi)
  const isFinished = order?.status === "served";

  // order se restaurant ka slug aur table number (order aane se pehle undefined)
  const restaurantSlug = order?.restaurant?.slug;
  const tableNumber = order?.tableNumber;

  // order aane ke baad dekho ki phone mein is table ke kitne orders save hain
  useEffect(() => {
    // restaurant ya table pata nahi to kuch nahi
    if (!restaurantSlug || !tableNumber) return;
    setSavedOrderCount(getTrackedOrderIds(restaurantSlug, tableNumber).length);
  }, [restaurantSlug, tableNumber]);

  // server se order maangne wala function
  const loadOrder = useCallback(async () => {
    try {
      // is order ki detail maango
      const res = await fetch(`/api/orders/${orderId}`, { cache: "no-store" });

      // order nahi mila ya id galat
      if (res.status === 404 || res.status === 400) {
        setLoadError("notFound");
        return;
      }

      // koi aur error aaya to catch mein bhejo
      if (!res.ok) throw new Error("Could not load order");

      // order ko state mein rakho aur error saaf
      setOrder(await res.json());
      setLoadError("");
    } catch (error) {
      // internet ya server band
      setLoadError("connection");
    } finally {
      // pehli loading khatam
      setIsLoading(false);
    }
  }, [orderId]);

  // page khulte hi order lao, phir har 5 second mein dobara, served ke baad nahi
  useEffect(() => {
    // pehli baar turant
    loadOrder();

    // order served ho chuka hai to timer lagana hi nahi
    if (isFinished) return;

    // har 5 second mein dohrao
    const timerId = setInterval(loadOrder, POLL_INTERVAL_MS);
    // page band ho ya isFinished badle to timer rok do
    return () => clearInterval(timerId);
  }, [loadOrder, isFinished]);

  // pehli baar load ho raha hai
  if (isLoading) {
    return (
      <p className="p-8 text-center text-gray-500">Loading your order...</p>
    );
  }

  // order mila hi nahi, ya link galat hai
  if (loadError === "notFound" || !order) {
    return (
      <div className="p-8 text-center">
        <p className="text-lg font-bold text-gray-900">Order not found</p>
        <p className="mt-1 text-sm text-gray-500">
          This link may be wrong. Please scan the QR on your table again.
        </p>
      </div>
    );
  }

  // payment ho chuka hai ya nahi (purane orders mein ye field nahi hoti, wo paid maane jate hain)
  const isPaid = order.paymentStatus !== "pending";

  // poori _id lambi hoti hai, isliye aakhri 6 akshar bade karke order number
  const orderNumber = order._id.slice(-6).toUpperCase();

  // menu par wapas jaane ka link, restaurant ya table na ho to khali
  const menuLink = order.restaurant
    ? `/r/${order.restaurant.slug}/t/${order.tableNumber}`
    : "/";

  return (
    // poora page, light grey background
    <div className="min-h-screen bg-gray-100 pb-8">
      {/* upar ka orange header, neeche gol */}
      <header className="rounded-b-3xl bg-gradient-to-br from-orange-600 to-orange-400 px-4 pb-16 pt-5 text-white">
        {/* content beech mein rahe */}
        <div className="mx-auto max-w-xl">
          {/* restaurant ka naam aur table */}
          <p className="text-xs opacity-90">
            {order.restaurant?.name} · Table {order.tableNumber}
          </p>
          {/* badlav 1: payment hua ho to status ka message, warna payment ka intezaar */}
          <h1 className="mt-1 text-2xl font-extrabold">
            {isPaid ? STATUS_HEADLINES[order.status] : "Waiting for payment"}
          </h1>
        </div>
      </header>

      {/* neeche ke cards, -mt-10 se header ke upar thode chadhe hue */}
      <main className="mx-auto -mt-10 max-w-xl space-y-4 px-4">
        {/* badlav 2: payment hua ho to timeline, warna payment ka message */}
        <div className="rounded-2xl bg-white p-5 shadow">
          {isPaid ? (
            <OrderStatusTimeline status={order.status} />
          ) : (
            <p className="text-sm text-gray-600">
              Your payment has not been confirmed yet. If you have already paid,
              please wait a moment or ask the staff.
            </p>
          )}
        </div>

        {/* order ka white card: number, table, items, bill */}
        <div className="rounded-2xl bg-white p-4 shadow">
          {/* upar ki row: order number aur table */}
          <div className="mb-2 flex items-center justify-between">
            <p className="font-bold text-gray-900">Order #{orderNumber}</p>
            <span className="rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-orange-700">
              Table {order.tableNumber}
            </span>
          </div>

          {/* har item: kitne piece, naam, us item ka total */}
          {order.items.map((item) => (
            <div
              key={item.menuItem}
              className="flex justify-between py-1 text-sm text-gray-600"
            >
              <span>
                {item.qty} × {item.name}
              </span>
              <span className="font-semibold text-gray-900">
                ₹{item.price * item.qty}
              </span>
            </div>
          ))}

          {/* GST ki row */}
          <div className="flex justify-between pt-1 text-sm text-gray-600">
            <span>GST</span>
            <span>₹{order.gst}</span>
          </div>

          {/* total ki row, upar dashed line */}
          <div className="mt-2 flex justify-between border-t border-dashed border-gray-300 pt-3 text-base font-extrabold text-gray-900">
            <span>Total</span>
            <span>₹{order.total}</span>
          </div>
        </div>

        {/* live ya offline ya completed ka chhota text */}
        <p className="text-center text-xs text-gray-500">
          {isFinished
            ? "Order completed"
            : loadError === "connection"
              ? "Connection lost, retrying..."
              : "Updates automatically"}
        </p>

        {/* phone mein 2 ya zyada orders hon to saari list ka button */}
        {savedOrderCount > 1 && (
          <Link
            href={`/r/${order.restaurant.slug}/t/${order.tableNumber}/orders`}
            className="block rounded-2xl border-2 border-orange-600 bg-white py-4 text-center font-bold text-orange-600"
          >
            All my orders ({savedOrderCount})
          </Link>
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
