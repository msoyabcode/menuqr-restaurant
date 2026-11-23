
"use client";

// state banane ke liye
import { useState } from "react";
// har item ka card
import MenuCard from "@/components/MenuCard";
// neeche chipki cart bar
import CartBar from "@/components/CartBar";
// cart ka panel (bill ke saath)
import CartSheet from "@/components/CartSheet";

// page.js se items ki list prop mein aati hai
export default function MenuWithFilter({ items }) {
  // kaun sa filter chuna hai: All, Veg ya Non-veg
  const [filter, setFilter] = useState("All");

  // cart ki list, shuruaat mein khali
  const [cart, setCart] = useState([]);

  // cart ka panel khula hai ya band, shuruaat mein band
  const [isCartOpen, setIsCartOpen] = useState(false);

  // cart panel kholne wala function
  const openCart = () => setIsCartOpen(true);

  // cart panel band karne wala function
  const closeCart = () => setIsCartOpen(false);

  // item ko cart mein jodne wala function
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
  // const addToCart = (item) => {
  //   // ye item cart mein pehle se hai ya nahi (_id se match)
  //   const exist = cart.find((c) => c._id === item._id);

  //   if (exist) {
  //     // pehle se hai: nayi list banao, match wale ki qty 1 badhao, baaki jaise hain waise
  //     setCart(
  //       cart.map((c) => (c._id === item._id ? { ...c, qty: c.qty + 1 } : c))
  //     );
  //   } else {
  //     // nahi hai: purani list ki copy lo aur naya item qty 1 ke saath jodo
  //     setCart([
  //       ...cart,
  //       { _id: item._id, name: item.name, price: item.price, qty: 1 },
  //     ]);
  //   }
  // };

  // item ki qty 1 kam karne wala function
  const removeFromCart = (item) => {
    // match wale item ki qty 1 kam, baaki jaise hain waise
    const updated = cart.map((c) =>
      c._id === item._id ? { ...c, qty: c.qty - 1 } : c
    );
    // jinki qty 0 ho gayi unhe list se hata do
    setCart(updated.filter((c) => c.qty > 0));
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
      <div className="flex gap-2 px-4 py-3">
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
      />
    </>
  );
}
