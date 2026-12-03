// page badalne ka sahi tareeka
import Link from "next/link";

// save ki hui order ki id MenuWithFilter se aati hai, na ho to kuch mat dikhao
export default function TrackOrderButton({ orderId }) {
  // order nahi hai to button nahi
  if (!orderId) return null;

  // poori id lambi hoti hai, isliye aakhri 6 akshar bade karke order number
  const orderNumber = orderId.slice(-6).toUpperCase();

  return (
    // chhota gol button, ek link hai, dabne par tracking page khulta hai
    // ml-auto: row ke right kone mein, shrink-0 aur whitespace-nowrap: text kate nahi
    <Link
      href={`/order/${orderId}`}
      // screen reader ko poora naam batane ke liye
      aria-label={`Track order ${orderNumber}`}
      className="ml-auto shrink-0 whitespace-nowrap rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow"
    >
      Track order
    </Link>
  );
}