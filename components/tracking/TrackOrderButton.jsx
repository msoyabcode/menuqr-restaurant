// page badalne ka sahi tareeka
import Link from "next/link";

// save ki hui orders ki ids, restaurant aur table MenuWithFilter se aate hain
export default function TrackOrderButton({ orderIds, restaurantSlug, tableNo }) {
  // koi order nahi hai to button nahi
  if (!orderIds || orderIds.length === 0) return null;

  // ek hi order ho to seedha uska tracking page, warna saare orders ki list
  const hasManyOrders = orderIds.length > 1;
  const href = hasManyOrders
    ? `/r/${restaurantSlug}/t/${tableNo}/orders`
    : `/order/${orderIds[0]}`;
  const label = hasManyOrders
    ? `My orders (${orderIds.length})`
    : "Track order";

  return (
    // chhota orange button, ml-auto se row ke right kone mein
    <Link
      href={href}
      className="ml-auto shrink-0 whitespace-nowrap rounded-full bg-orange-600 px-4 py-2 text-sm font-semibold text-white shadow"
    >
      {label}
    </Link>
  );
}