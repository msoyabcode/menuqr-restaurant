// ek order ka card: order (tableRound ke saath), column ki jankari, update ho raha hai ya nahi, aur button ka function board se aate hain
export default function OrderTicket({ order, column, isUpdating, onMoveNext }) {
  // order ko aaye hue kitne minute hue
  const minutesAgo = Math.floor(
    (Date.now() - new Date(order.createdAt).getTime()) / 60000
  );

  // time ka text: 0 minute ho to "just now", warna "5 min ago"
  const timeLabel = minutesAgo < 1 ? "just now" : `${minutesAgo} min ago`;

  // 10 minute ya zyada ho gaye aur order abhi ready nahi hua to late
  const isLate = minutesAgo >= 10 && order.status !== "ready";

  // poori _id lambi hoti hai, isliye aakhri 6 akshar bade karke order number
  const orderNumber = order._id.slice(-6).toUpperCase();

  return (
    // card: upar mota border, late ho to laal, warna column ka rang
    <div
      className={`flex flex-col gap-2 rounded-2xl border-t-4 bg-white p-4 shadow ${
        isLate ? "border-red-600" : column.borderClass
      }`}
    >
      {/* upar ki row: left mein table, right mein time */}
      <div className="flex items-baseline justify-between">
        {/* bada table number */}
        <h3 className="text-2xl font-extrabold text-gray-900">
          Table {order.tableNumber}
        </h3>
        {/* kitne minute pehle aaya, late ho to laal aur LATE likha */}
        <span
          className={`text-sm font-bold ${
            isLate ? "text-red-600" : "text-gray-500"
          }`}
        >
          {isLate ? `${timeLabel} · LATE` : timeLabel}
        </span>
      </div>

      {/* table ka pehla order ho to NEW TABLE, warna kaunsa order hai */}
      {order.tableRound === 1 ? (
        <span className="w-fit rounded-full bg-orange-100 px-3 py-1 text-xs font-extrabold text-orange-700">
          NEW TABLE
        </span>
      ) : (
        <span className="w-fit rounded-full bg-indigo-100 px-3 py-1 text-xs font-extrabold text-indigo-700">
          Order {order.tableRound} at this table
        </span>
      )}

      {/* order ka number */}
      <p className="text-xs text-gray-500">Order #{orderNumber}</p>

      {/* items ki list, upar dotted line */}
      <ul className="mt-1 border-t border-dashed border-gray-300 pt-2">
        {order.items.map((item) => (
          <li key={item.menuItem} className="flex items-center gap-3 py-1">
            {/* kitne piece, jaise 2× */}
            <span className="rounded-lg bg-gray-100 px-2 py-0.5 text-sm font-extrabold text-gray-900">
              {item.qty}×
            </span>
            {/* item ka naam */}
            <span className="font-semibold text-gray-900">{item.name}</span>
          </li>
        ))}
      </ul>

      {/* order ka total */}
      <div className="flex justify-between text-sm text-gray-500">
        <span>Total</span>
        <b className="text-gray-900">₹{order.total}</b>
      </div>

      {/* bada button: dabne par order agle status par jata hai */}
      <button
        onClick={onMoveNext}
        // update ho raha ho to dobara na dab sake
        disabled={isUpdating}
        className={`mt-1 h-12 rounded-xl text-base font-bold disabled:opacity-60 ${column.buttonClass}`}
      >
        {/* update ke waqt text badal jata hai */}
        {isUpdating ? "Updating..." : column.buttonLabel}
      </button>
    </div>
  );
}