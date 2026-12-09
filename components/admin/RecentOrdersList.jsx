// har status ka naam aur rang
const STATUS_STYLES = {
  placed: { label: "New", className: "bg-orange-50 text-orange-700" },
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

// dashboard se orders ki list aati hai
export default function RecentOrdersList({ orders }) {
  // koi order nahi to message
  if (orders.length === 0) {
    return <p className="py-6 text-center text-sm text-gray-500">No orders yet</p>;
  }

  return (
    <ul>
      {orders.map((order) => {
        // is order ke status ka naam aur rang
        const status = STATUS_STYLES[order.status];

        return (
          <li
            key={order.id}
            className="flex items-center gap-3 border-b border-gray-100 py-3 last:border-b-0"
          >
            {/* left: table aur kitne items, kitne der pehle */}
            <div className="flex-1">
              <p className="font-bold text-gray-900">Table {order.tableNumber}</p>
              <p className="text-xs text-gray-500">
                {order.itemCount} {order.itemCount === 1 ? "item" : "items"} ·{" "}
                {timeAgo(order.createdAt)}
              </p>
            </div>
            {/* total */}
            <p className="font-bold text-gray-900">₹{order.total}</p>
            {/* status ka chhota gol label */}
            <span
              className={`rounded-full px-3 py-1 text-xs font-bold ${status.className}`}
            >
              {status.label}
            </span>
          </li>
        );
      })}
    </ul>
  );
}