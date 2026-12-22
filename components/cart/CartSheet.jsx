// photo dikhane ke liye
import Image from "next/image";
// order hone ke baad ka screen
import OrderSuccess from "@/components/order/OrderSuccess";

// cart, khula/band, aur functions MenuWithFilter se aate hain
export default function CartSheet({
  cart,
  isCartOpen,
  onCloseCart,
  onAddToCart,
  onRemoveFromCart,
  onPlaceOrder,
  isPlacingOrder,
  orderError,
  placedOrder,
  restaurantName,
  tableNo,
  gstRate,
}) {
  // cart band hai to kuch mat dikhao
  if (!isCartOpen) return null;
  // order ho gaya hai to cart nahi, sirf success screen dikhao
  if (placedOrder) {
    return (
      // wahi kaala parda
      <div
        onClick={onCloseCart}
        className="fixed inset-0 z-50 flex items-end bg-black/60"
      >
        {/* white panel, click yahin ruk jaye */}
        <div
          onClick={(e) => e.stopPropagation()}
          className="mx-auto w-full max-w-xl rounded-t-3xl bg-white"
        >
          {/* Back to menu dabne par cart band, aur placedOrder bhi saaf */}
          <OrderSuccess order={placedOrder} onDone={onCloseCart} />
        </div>
      </div>
    );
  }

  // subtotal: sab items ka price * qty ka jod, bina tax ke
  const subtotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  // GST: restaurant ke rate se, Math.round se poora number
  const gst = Math.round(subtotal * gstRate);

  // total: customer yahi dega
  const total = subtotal + gst;

  return (
    // kaala parda: poori screen par, sabse upar, dabane par panel band
    <div
      onClick={onCloseCart}
      className="fixed inset-0 z-50 flex items-end bg-black/60"
    >
      {/* white panel: click yahin ruk jaye, parde tak na pahunche */}
      {/* flex-col: handle + header upar, list beech mein, button neeche */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="mx-auto flex max-h-[90vh] w-full max-w-xl flex-col rounded-t-3xl bg-gray-50"
      >
        {/* upar ki chhoti grey patti, swipe wala look */}
        <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-gray-300" />

        {/* header: left mein title aur table, right mein close button */}
        <div className="flex items-center justify-between px-4 pb-3 pt-3">
          <div>
            {/* panel ka title */}
            <h2 className="text-xl font-extrabold text-gray-900">Your order</h2>
            {/* table number, abhi fixed, baad mein URL se aayega */}
            <p className="text-xs text-gray-500">
              Table {tableNo} · {restaurantName}
            </p>
          </div>
          {/* gol grey close button */}
          <button
            onClick={onCloseCart}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-gray-200 text-gray-700"
          >
            ✕
          </button>
        </div>

        {/* scroll hone wala hissa: items aur bill, lambi list ho to yahi scroll hoga */}
        <div className="flex-1 overflow-y-auto px-4">
          {/* cart khali ho to message */}
          {cart.length === 0 ? (
            <div className="py-12 text-center">
              {/* bada message */}
              <p className="text-lg font-bold text-gray-800">
                Your cart is empty
              </p>
              {/* chhota hint */}
              <p className="mt-1 text-sm text-gray-500">
                Add something tasty from the menu
              </p>
            </div>
          ) : (
            <>
              {/* items ka white card */}
              <div className="rounded-2xl bg-white p-3 shadow-sm">
                {/* har item ki ek row */}
                {cart.map((c) => (
                  <div
                    key={c._id}
                    className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-b-0"
                  >
                    {/* photo ho to dikhao, na ho to grey dabba */}
                    {c.image ? (
                      <Image
                        src={c.image}
                        alt={c.name}
                        width={56}
                        height={56}
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                        unoptimized={c.image.startsWith("/api/")}
                      />
                    ) : (
                      <div className="h-14 w-14 shrink-0 rounded-xl bg-gray-200" />
                    )}

                    {/* beech: naam, veg dot, price x qty */}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        {/* chhota veg/non-veg dot */}
                        <span
                          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                            c.isVeg ? "bg-green-600" : "bg-red-600"
                          }`}
                        />
                        {/* item ka naam, lamba ho to ... se kat jaye (truncate) */}
                        <p className="truncate font-semibold text-gray-900">
                          {c.name}
                        </p>
                      </div>
                      {/* ek item ka price */}
                      <p className="mt-0.5 text-xs text-gray-500">
                        ₹{c.price} each
                      </p>
                    </div>

                    {/* right: stepper aur is item ka total, ek ke neeche ek */}
                    <div className="flex flex-col items-end gap-1">
                      {/* stepper: halka orange background */}
                      <div className="flex items-center rounded-lg border border-orange-600 bg-orange-50 text-orange-600">
                        {/* minus: qty 1 kam */}
                        <button
                          onClick={() => onRemoveFromCart(c)}
                          className="px-3 py-1 text-lg font-bold"
                        >
                          −
                        </button>
                        {/* abhi ki qty */}
                        <span className="min-w-5 text-center text-sm font-bold">
                          {c.qty}
                        </span>
                        {/* plus: qty 1 zyada */}
                        <button
                          onClick={() => onAddToCart(c)}
                          className="px-3 py-1 text-lg font-bold"
                        >
                          +
                        </button>
                      </div>
                      {/* is item ka total */}
                      <p className="text-sm font-bold text-gray-900">
                        ₹{c.price * c.qty}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              {/* bill ka alag white card */}
              <div className="my-4 rounded-2xl bg-white p-4 text-sm shadow-sm">
                {/* card ka title */}
                <p className="mb-3 font-bold text-gray-900">Bill details</p>
                {/* subtotal ki row */}
                <div className="flex justify-between text-gray-600">
                  <span>Item total</span>
                  <span>₹{subtotal}</span>
                </div>
                {/* GST ki row */}
                <div className="mt-2 flex justify-between text-gray-600">
                  <span>GST ({Math.round(gstRate * 100)}%)</span>
                  <span>₹{gst}</span>
                </div>
                {/* total ki row, upar patli line, bold aur bada */}
                <div className="mt-3 flex justify-between border-t border-dashed border-gray-300 pt-3 text-base font-extrabold text-gray-900">
                  <span>To pay</span>
                  <span>₹{total}</span>
                </div>
              </div>
            </>
          )}
        </div>

               {/* neeche chipka hua hissa: cart khali na ho tabhi dikhao */}
        {cart.length > 0 && (
          <div className="border-t border-gray-200 bg-white p-4">
            {/* order ya payment mein dikkat ho to laal message, warna kuch nahi */}
            {orderError && (
              <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-600">
                {orderError}
              </p>
            )}

            {/* Pay now button: dabne par server order banata hai aur payment popup khulta hai */}
            <button
              onClick={onPlaceOrder}
              // kaam chal raha ho to button band
              disabled={isPlacingOrder}
              className="flex w-full items-center justify-between rounded-2xl bg-orange-600 px-5 py-4 font-bold text-white shadow-lg disabled:opacity-60"
            >
              {/* kaam chal raha ho to text badal jata hai */}
              <span>{isPlacingOrder ? "Please wait..." : "Pay now"}</span>
              {/* total price */}
              <span>₹{total}</span>
            </button>

            {/* chhota hint: kaun se tareeke chalte hain */}
            <p className="mt-2 text-center text-xs text-gray-500">
              Secure payment by Razorpay · UPI, cards, netbanking
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
