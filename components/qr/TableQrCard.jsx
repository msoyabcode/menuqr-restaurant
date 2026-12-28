// // QR image dikhane ke liye
// import Image from "next/image";

// // ek table ka QR card, page se restaurant ka naam, table number aur QR image aate hain
// export default function TableQrCard({ restaurantName, tableNumber, qrImage }) {
//   return (
//     // white card, sab kuch beech mein, print mein card beech se na kate (break-inside-avoid)
//     <div className="flex break-inside-avoid flex-col items-center rounded-2xl bg-white p-4 shadow">
//       {/* restaurant ka naam */}
//       <p className="font-bold text-gray-900">{restaurantName}</p>
//       {/* QR image, unoptimized isliye ki ye data URL hai */}
//       <Image
//         src={qrImage}
//         alt={`QR code for table ${tableNumber}`}
//         width={200}
//         height={200}
//         unoptimized
//       />
//       {/* table number bada aur orange */}
//       <p className="mt-2 text-lg font-extrabold text-orange-600">
//         Table {tableNumber}
//       </p>
//       {/* chhota hint */}
//       <p className="text-xs text-gray-500">Scan to order</p>
//     </div>
//   );
// }









// QR image dikhane ke liye
import Image from "next/image";

// ek table ka QR card, page se restaurant ka naam, table number aur QR image aate hain
export default function TableQrCard({ restaurantName, tableNumber, qrImage }) {
  return (
    // white card, sab kuch beech mein, print mein card beech se na kate (break-inside-avoid)
    <div className="flex break-inside-avoid flex-col items-center rounded-2xl bg-white p-4 text-center shadow">
      {/* restaurant ka naam */}
      <p className="font-bold text-gray-900">{restaurantName}</p>

      {/* bada message: customer ko kya karna hai */}
      <p className="text-sm font-extrabold text-orange-600">
        Scan to see the menu and order
      </p>

      {/* QR image, unoptimized isliye ki ye data URL hai */}
      <Image
        src={qrImage}
        alt={`QR code for table ${tableNumber}`}
        width={200}
        height={200}
        unoptimized
      />

      {/* table number bada aur orange */}
      <p className="text-lg font-extrabold text-orange-600">
        Table {tableNumber}
      </p>

      {/* 3 chhote steps: scan kaise karna hai */}
      <ol className="mt-2 space-y-0.5 text-left text-xs text-gray-600">
        <li>1. Open your phone camera</li>
        <li>2. Scan  the QR code</li>
        <li>3. Tap the link that appears</li>
      </ol>
    
    </div>
  );
}