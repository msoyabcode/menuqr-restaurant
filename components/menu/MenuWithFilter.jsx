"use client";

// state banane ke liye
import { useState, useEffect } from "react";
// har item ka card
import MenuCard from "@/components/menu/MenuCard";
// neeche chipki cart bar
import CartBar from "@/components/cart/CartBar";
// cart ka panel (bill ke saath)
import CartSheet from "@/components/cart/CartSheet";

// order ki id browser mein save aur padhne ke helper
import { saveTrackedOrder, getTrackedOrder } from "@/lib/trackedOrder";
// upar wala "Track my order" banner
import TrackOrderButton from "@/components/tracking/TrackOrderButton";
// menu ke server data ko dobara laane ke liye
import { useRouter } from "next/navigation";



// page.js se items ki list prop mein aati hai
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

  // order bhejte waqt true, taaki button dobara na dab sake
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);
  // order fail ho to message yahan aayega
  const [orderError, setOrderError] = useState("");
  // order ho jaye to server ka order yahan aayega, abhi koi nahi
  const [placedOrder, setPlacedOrder] = useState(null);
  // browser mein save ki hui order ki id, abhi koi nahi
const [trackedOrderId, setTrackedOrderId] = useState(null);


// menu khulte hi dekho ki is table ka koi order pehle se save hai ya nahi
useEffect(() => {
  // localStorage sirf browser mein hota hai, isliye useEffect ke andar
  const saved = getTrackedOrder(restaurantSlug, tableNo);
  // mila to uski id rakho, warna null
  setTrackedOrderId(saved ? saved.id : null);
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
  // item ko cart mein jodne wala function
  const addToCart = (item) => {
    // ye item cart mein pehle se hai ya nahi (_id se match)
    const exist = cart.find((c) => c._id === item._id);
    if (exist) {
      // pehle se hai: match wale ki qty 1 badhao, baaki jaise hain waise
      setCart(
        cart.map((c) => (c._id === item._id ? { ...c, qty: c.qty + 1 } : c)),
      );
    } else {
      // nahi hai: naya item jodo, ab image aur isVeg bhi saath mein save hoga
      setCart([
        ...cart,
        {
          _id: item._id,
          name: item.name,
          price: item.price,
          // cart panel ki photo ke liye (ye line pehle nahi thi)
          image: item.image,
          // cart panel ke veg/non-veg dot ke liye (ye bhi nahi thi)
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
      c._id === item._id ? { ...c, qty: c.qty - 1 } : c,
    );
    // jinki qty 0 ho gayi unhe list se hata do
    setCart(updated.filter((c) => c.qty > 0));
  };

  // cart ko server par bhejkar order banane wala function
  const placeOrder = async () => {
    // pehle se order ja raha hai to dobara mat bhejo
    if (isPlacingOrder) return;

    // loading shuru, purana error saaf
    setIsPlacingOrder(true);
    setOrderError("");

    try {
      // server ko POST bhejo, relative URL isliye ki client component hai
      const res = await fetch("/api/orders", {
        method: "POST",
        // batao ki body JSON hai
        headers: { "Content-Type": "application/json" },
        // body text mein badlo: sirf _id aur qty bhejo, price server khud nikaalega
        body: JSON.stringify({
          // kis restaurant ka order hai, URL se aaya hua slug
          restaurantSlug,
          // kis table ka order hai, URL se aaya hua number
          tableNumber: tableNo,
          items: cart.map((c) => ({ _id: c._id, qty: c.qty, price: c.price })),
        }),
      });

      // server ka jawab JSON mein badlo
      const data = await res.json();

          // price badal gaye: cart ke prices naye karo, menu refresh karo, customer ko batao
    if (res.status === 409 && data.updatedPrices) {
      // har updated price ke hisaab se cart ka item badlo
      setCart((prev) =>
        prev.map((c) => {
          const updated = data.updatedPrices.find((u) => u._id === c._id);
          return updated ? { ...c, price: updated.price } : c;
        })
      );
      // menu ke cards ke prices bhi naye
      router.refresh();
      setOrderError(data.error);
      return;
    }
      // fetch 400/500 par error nahi deta, isliye khud check karo
      if (!res.ok) {
        setOrderError(data.error || "Could not place order");
        return;
      }

      // order ho gaya: server ka order yaad rakho aur cart khali karo
      setPlacedOrder(data);
      // order ki id browser mein bhi save karo, taaki menu par wapas aake bhi track kar sake
saveTrackedOrder(restaurantSlug, tableNo, data._id);
setTrackedOrderId(data._id);
      setCart([]);
    } catch (error) {
      // internet ya server band ho to yahan aayega
      setOrderError("Network problem, please try again");
    } finally {
      // success ho ya error, loading band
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
      {/* All / Veg / Non-veg buttons */}
      <div className="flex flex-wrap items-center gap-2 px-4 py-3">
        <button
          onClick={() => setFilter("All")}
          className={`rounded-full px-4 py-2 cursor-pointer text-sm font-semibold text-black shadow ${
            filter === "All" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          All
        </button>

        <button
          onClick={() => setFilter("Veg")}
          className={`rounded-full px-4 py-2 cursor-pointer text-sm font-semibold text-black shadow ${
            filter === "Veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Veg
        </button>

        <button
          onClick={() => setFilter("Non-veg")}
          className={`rounded-full px-4 py-2 cursor-pointer text-sm font-semibold text-black shadow ${
            filter === "Non-veg" ? "bg-gray-900 text-white" : "bg-white"
          }`}
        >
          Non-veg
        </button>


  {/* order place ho chuka ho to right mein chhota Track order button */}
  <TrackOrderButton orderId={trackedOrderId} />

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
