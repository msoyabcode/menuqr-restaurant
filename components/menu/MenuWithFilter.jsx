"use client";

// state aur effect (page khulte hi kuch chalane ke liye) ke liye
import { useState, useEffect } from "react";
// menu ke server data ko dobara laane ke liye
import { useRouter } from "next/navigation";
// har item ka card
import MenuCard from "@/components/menu/MenuCard";
// neeche chipki cart bar
import CartBar from "@/components/cart/CartBar";
// cart ka panel (bill ke saath)
import CartSheet from "@/components/cart/CartSheet";
// chips ke saamne "Track order" ya "My orders" button
import TrackOrderButton from "@/components/tracking/TrackOrderButton";
// order ki ids browser mein save aur padhne ke helper
import { saveTrackedOrder, getTrackedOrderIds, removeTrackedOrders } from "@/lib/trackedOrder";
// Razorpay ka payment window kholne ke liye
import { loadRazorpay } from "@/lib/loadRazorpay";


// page se items, restaurant aur table ki jankari aati hai
export default function MenuWithFilter({
  items,
  restaurantSlug,
  restaurantName,
  tableNo,
  gstRate,
}) {
  // server ka data (naye prices) dobara laane ke liye
  const router = useRouter();

  // kaun sa filter chuna hai: All, Veg ya Non-veg
  const [filter, setFilter] = useState("All");

  // cart ki list, shuruaat mein khali
  const [cart, setCart] = useState([]);

  // cart ka panel khula hai ya band, shuruaat mein band
  const [isCartOpen, setIsCartOpen] = useState(false);

  // payment ya order bhejte waqt true, taaki button dobara na dab sake
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // order ya payment fail ho to message yahan aayega
  const [orderError, setOrderError] = useState("");

  // payment ke baad confirm hua order yahan aayega, abhi koi nahi
  const [placedOrder, setPlacedOrder] = useState(null);

  // browser mein save kiye hue orders ki ids, abhi koi nahi
  const [trackedOrderIds, setTrackedOrderIds] = useState([]);

    // menu khula rehte hue bhi server se poochte raho ki kaun si orders band ho gayi (jaise table clear)
  useEffect(() => {
    // page band hone par purane jawab ignore karne ke liye
    let isCancelled = false;

    const syncWithServer = async () => {
      // phone ki saved ids, har baar taaza padho
      const localIds = getTrackedOrderIds(restaurantSlug, tableNo);

      // button ko phone ki list ke hisaab se rakho, list wahi ho to dobara render mat karo
      setTrackedOrderIds((prev) =>
        prev.join(",") === localIds.join(",") ? prev : localIds
      );

      // koi id nahi to server se kuch poochna hi nahi
      if (localIds.length === 0) return;

      try {
        // in ids ke baare mein server se poochho
        const res = await fetch(
          `/api/my-orders?restaurant=${encodeURIComponent(restaurantSlug)}&ids=${localIds.join(",")}`,
          { cache: "no-store" }
        );
        if (!res.ok) return;

        const data = await res.json();

        // koi id band nahi hui ya page band ho gaya to kuch nahi
        if (isCancelled || data.closedIds.length === 0) return;

        // band ids phone se hatao, aur bachi hui ids se button badlo
        setTrackedOrderIds(
          removeTrackedOrders(restaurantSlug, tableNo, data.closedIds)
        );
      } catch (error) {
        // internet nahi to phone ki list waisi hi rehne do
      }
    };

    // pehli baar turant
    syncWithServer();

    // phir har 5 second mein
    const timerId = setInterval(syncWithServer, 5000);

    // customer tab par wapas aaye (phone unlock kare) to turant
    const handleVisible = () => {
      if (document.visibilityState === "visible") syncWithServer();
    };
    document.addEventListener("visibilitychange", handleVisible);

    // page band ho to timer aur listener hata do
    return () => {
      isCancelled = true;
      clearInterval(timerId);
      document.removeEventListener("visibilitychange", handleVisible);
    };
  }, [restaurantSlug, tableNo]);

  // cart panel kholne wala function
  const openCart = () => setIsCartOpen(true);

  // cart panel band karne wala function
  const closeCart = () => {
    // panel band karo
    setIsCartOpen(false);
    // purana success screen bhi hata do, taaki agli baar cart normal khule
    setPlacedOrder(null);
  };

  // item ko cart mein jodne wala function
  const addToCart = (item) => {
    // ye item cart mein pehle se hai ya nahi (_id se match)
    const exist = cart.find((c) => c._id === item._id);

    if (exist) {
      // pehle se hai: match wale ki qty 1 badhao, baaki jaise hain waise
      setCart(
        cart.map((c) => (c._id === item._id ? { ...c, qty: c.qty + 1 } : c))
      );
    } else {
      // nahi hai: purani list ki copy lo aur naya item qty 1 ke saath jodo
      setCart([
        ...cart,
        {
          _id: item._id,
          name: item.name,
          price: item.price,
          // cart panel ki photo aur veg dot ke liye
          image: item.image,
          isVeg: item.isVeg,
          qty: 1,
        },
      ]);
    }
  };

  // item ki qty 1 kam karne wala function
  const removeFromCart = (item) => {
    // match wale item ki qty 1 kam, baaki jaise hain waise
    const updated = cart.map((c) =>
      c._id === item._id ? { ...c, qty: c.qty - 1 } : c
    );
    // jinki qty 0 ho gayi unhe list se hata do
    setCart(updated.filter((c) => c.qty > 0));
  };

  // payment ho gaya: server se signature check karwao, sahi ho to order confirm
  const confirmPayment = async (order, response) => {
    // confirm hote waqt button band
    setIsPlacingOrder(true);
    setOrderError("");

    // confirm na ho paye to customer ko ye message, payment id ke saath
    const unconfirmedMessage = `Payment received but could not be confirmed. Please show this to the staff: ${response.razorpay_payment_id}`;

    try {
      // server ko payment id aur signature bhejo
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: order._id,
          razorpayPaymentId: response.razorpay_payment_id,
          razorpaySignature: response.razorpay_signature,
        }),
      });

      // server ka jawab, ab paid order
      const paidOrder = await res.json();

      // confirm nahi hua
      if (!res.ok) {
        setOrderError(unconfirmedMessage);
        return;
      }

      // order confirm: success screen aur cart khali
      setPlacedOrder(paidOrder);
      setCart([]);
      // order ki id browser mein save karo, aur button ke liye list taaza karo
      saveTrackedOrder(restaurantSlug, tableNo, paidOrder._id);
      setTrackedOrderIds(getTrackedOrderIds(restaurantSlug, tableNo));
    } catch (error) {
      // internet gaya, lekin payment ho chuka hai
      setOrderError(unconfirmedMessage);
    } finally {
      // button wapas chalu
      setIsPlacingOrder(false);
    }
  };

  // Razorpay ka payment popup kholo
  const openPaymentWindow = (order) => {
    // payment safal hua ya nahi, popup band hone par message ke liye
    let isPaid = false;

    const razorpay = new window.Razorpay({
      // test ya live key, browser ke liye
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
      // server ne jo amount (paise mein) aur Razorpay order id di
      amount: order.payment.amount,
      currency: order.payment.currency,
      order_id: order.payment.razorpayOrderId,
      // popup mein jo naam aur description dikhe
      name: restaurantName,
      description: `Table ${tableNo} order`,
      theme: { color: "#E8590C" },
      // payment safal hone par ye chalega
      handler: (response) => {
        isPaid = true;
        confirmPayment(order, response);
      },
      modal: {
        // customer ne popup band kiya aur payment safal nahi hua to message
        ondismiss: () => {
          if (!isPaid) {
            setOrderError(
              "Payment cancelled. Your cart is safe, tap Pay now to try again."
            );
          }
        },
      },
    });

    // payment fail hone par message
    razorpay.on("payment.failed", () => {
      setOrderError("Payment failed. Please try again.");
    });

    // popup kholo
    razorpay.open();
  };

  // cart ko server par bhejo, phir payment popup kholo
  const placeOrder = async () => {
    // pehle se kaam chal raha hai to dobara mat bhejo
    if (isPlacingOrder) return;

    // loading shuru, purana error saaf
    setIsPlacingOrder(true);
    setOrderError("");

    try {
      // server pending order aur Razorpay order banayega
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          // kis restaurant aur table ka order hai, URL se aaye hue
          restaurantSlug,
          tableNumber: tableNo,
          // har item ki id, qty aur wo price jo customer ne dekha tha
          items: cart.map((c) => ({ _id: c._id, qty: c.qty, price: c.price })),
        }),
      });

      // server ka jawab padho
      const data = await res.json();

      // price badal gaye: cart ke prices naye karo, menu refresh karo, customer ko batao
      if (res.status === 409 && data.updatedPrices) {
        setCart((prev) =>
          prev.map((c) => {
            const updated = data.updatedPrices.find((u) => u._id === c._id);
            return updated ? { ...c, price: updated.price } : c;
          })
        );
        router.refresh();
        setOrderError(data.error);
        return;
      }

      // koi aur error
      if (!res.ok) {
        setOrderError(data.error || "Could not place order");
        return;
      }

      // Razorpay ka script load karo
      const isLoaded = await loadRazorpay();
      if (!isLoaded) {
        setOrderError("Could not open payment. Check your internet and try again.");
        return;
      }

      // payment popup kholo
      openPaymentWindow(data);
    } catch (error) {
      // internet ya server band
      setOrderError("Network problem, please try again");
    } finally {
      // button wapas chalu
      setIsPlacingOrder(false);
    }
  };

  // filter ke hisaab se items chhaanto
  const filteredItems = items.filter((item) => {
    // All: sab dikhao
    if (filter === "All") return true;
    // Veg: sirf veg items
    if (filter === "Veg") return item.isVeg;
    // Non-veg: sirf non-veg items
    return !item.isVeg;
  });

  return (
    // kai cheezein return karni hain, isliye <> </> mein lapeta
    <>
      {/* All / Veg / Non-veg buttons, aur right mein Track order ya My orders button */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <button
          onClick={() => setFilter("All")}
          className={`rounded-full px-4 py-2 text-sm font-semibold text-black shadow ${
            filter === "All" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("Veg")}
          className={`rounded-full px-4 py-2 text-sm font-semibold text-black shadow ${
            filter === "Veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Veg
        </button>

        <button
          onClick={() => setFilter("Non-veg")}
          className={`rounded-full px-4 py-2 text-sm font-semibold text-black shadow ${
            filter === "Non-veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Non-veg
        </button>

        {/* orders ho chuke hon to right mein button: ek order par Track order, zyada par My orders */}
        <TrackOrderButton
          orderIds={trackedOrderIds}
          restaurantSlug={restaurantSlug}
          tableNo={tableNo}
        />
      </div>

      {/* cards ka grid, pb-28 se neeche cart bar ke liye jagah */}
      <div className="grid grid-cols-2 gap-4 p-4 pb-28 md:grid-cols-4">
        {filteredItems.map((item) => {
          // cart mein is item ki qty, na ho to 0
          const qty = cart.find((c) => c._id === item._id)?.qty || 0;

          return (
            <MenuCard
              key={item._id}
              item={item}
              // is item ki cart mein kitni qty hai
              qty={qty}
              // + dabne par item add
              onAdd={() => addToCart(item)}
              // - dabne par qty 1 kam
              onRemove={() => removeFromCart(item)}
            />
          );
        })}
      </div>

      {/* neeche wali bar, View cart dabne par panel khulega */}
      <CartBar cart={cart} onOpenCart={openCart} />

      {/* cart ka panel, isCartOpen true ho tabhi dikhega */}
      <CartSheet
        cart={cart}
        isCartOpen={isCartOpen}
        onCloseCart={closeCart}
        onAddToCart={addToCart}
        onRemoveFromCart={removeFromCart}
        onPlaceOrder={placeOrder}
        isPlacingOrder={isPlacingOrder}
        orderError={orderError}
        placedOrder={placedOrder}
        restaurantName={restaurantName}
        tableNo={tableNo}
        gstRate={gstRate}
      />
    </>
  );
}