

// cart ki list aur cart kholne wala function MenuWithFilter se aate hain
export default function CartBar({ cart, onOpenCart }) {
  // sab items ki qty ka jod
  const totalItems = cart.reduce((sum, c) => sum + c.qty, 0);

  // har item ka price * qty, sab ka jod
  const totalPrice = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  // cart khali hai to bar mat dikhao
  if (totalItems === 0) return null;

  return (
    // fixed: scroll karne par bhi screen ke neeche chipki rehti hai
    <div className="fixed bottom-4 left-4 right-4 mx-auto flex max-w-3xl items-center justify-between rounded-2xl bg-orange-600 px-4 py-3 text-white shadow-lg">
      {/* left: items ki count aur total price */}
      <div>
        {/* 1 item ya 2 items */}
        <p className="text-xs">
          {totalItems} {totalItems === 1 ? "item" : "items"}
        </p>
        {/* total price */}
        <p className="text-lg font-bold">₹{totalPrice}</p>
      </div>

      {/* right: button, dabne par cart panel khulta hai */}
      <button
        onClick={onOpenCart}
        className="rounded-xl bg-white px-5 py-3 font-bold text-orange-600"
      >
        View cart
      </button>
    </div>
  );
}


