// page badalne ke liye
import Link from "next/link";

// order ho jaane ke baad ka screen, order aur "Back to menu" ka function CartSheet se aate hain
export default function OrderSuccess({ order, onDone }) {
  // poori _id lambi hoti hai, isliye aakhri 6 akshar bade karke order number bana lo
  const orderNumber = order._id.slice(-6).toUpperCase();

  return (
    // sab kuch beech mein, upar neeche thodi jagah
    <div className="px-6 py-10 text-center">
      {/* hara gol dabba, andar tick */}
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
        ✓
      </div>

      {/* bada message */}
      <h2 className="mt-4 text-2xl font-extrabold text-gray-900">Order placed!</h2>
      {/* chhota hint */}
      <p className="mt-1 text-sm text-gray-500">
        The kitchen has received your order
      </p>

      {/* order ki jankari ka grey card */}
      <div className="mt-6 rounded-2xl bg-gray-50 p-4 text-sm">
        {/* order number */}
        <div className="flex justify-between text-gray-600">
          <span>Order number</span>
          <span className="font-bold text-gray-900">#{orderNumber}</span>
        </div>
        {/* table number */}
        <div className="mt-2 flex justify-between text-gray-600">
          <span>Table</span>
          <span className="font-bold text-gray-900">{order.tableNumber}</span>
        </div>
        {/* total, server ne jo nikaala wahi */}
        <div className="mt-2 flex justify-between text-gray-600">
          <span>Total</span>
          <span className="font-bold text-gray-900">₹{order.total}</span>
        </div>
      </div>

      {/* naya button: tracking page par le jata hai, order ki _id link mein hai */}
      <Link
        href={`/order/${order._id}`}
        className="mt-6 block w-full rounded-2xl bg-orange-600 py-4 font-bold text-white"
      >
        Track my order
      </Link>

      {/* purana button ab doosra: menu par wapas, border wala halka button */}
      <button
        onClick={onDone}
        className="mt-3 w-full rounded-2xl border-2 border-gray-200 py-4 font-bold text-gray-700"
      >
        Back to menu
      </button>
    </div>
  );
}






// // order ho jaane ke baad ka screen, order aur "Back to menu" ka function CartSheet se aate hain
// export default function OrderSuccess({ order, onDone }) {
//   // poori _id lambi hoti hai, isliye aakhri 6 akshar bade karke order number bana lo
//   const orderNumber = order._id.slice(-6).toUpperCase();

//   return (
//     // sab kuch beech mein, upar neeche thodi jagah
//     <div className="px-6 py-10 text-center">
//       {/* hara gol dabba, andar tick */}
//       <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl text-green-600">
//         ✓
//       </div>

//       {/* bada message */}
//       <h2 className="mt-4 text-2xl font-extrabold text-gray-900">Order placed!</h2>
//       {/* chhota hint */}
//       <p className="mt-1 text-sm text-gray-500">
//         The kitchen has received your order
//       </p>

//       {/* order ki jankari ka grey card */}
//       <div className="mt-6 rounded-2xl bg-gray-50 p-4 text-sm">
//         {/* order number */}
//         <div className="flex justify-between text-gray-600">
//           <span>Order number</span>
//           <span className="font-bold text-gray-900">#{orderNumber}</span>
//         </div>
//         {/* table number */}
//         <div className="mt-2 flex justify-between text-gray-600">
//           <span>Table</span>
//           <span className="font-bold text-gray-900">{order.tableNumber}</span>
//         </div>
//         {/* total, server ne jo nikaala wahi */}
//         <div className="mt-2 flex justify-between text-gray-600">
//           <span>Total</span>
//           <span className="font-bold text-gray-900">₹{order.total}</span>
//         </div>
//       </div>

//       {/* dabne par panel band aur menu wapas */}
//       <button
//         onClick={onDone}
//         className="mt-6 w-full rounded-2xl bg-orange-600 py-4 font-bold text-white"
//       >
//         Back to menu
//       </button>
//     </div>
//   );
// }