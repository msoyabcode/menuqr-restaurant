// // galat restaurant par 404 page
// import { notFound } from "next/navigation";
// // link ko QR image mein badalne wali library
// import QRCode from "qrcode";
// // ek table ka QR card
// import TableQrCard from "@/components/qr/TableQrCard";

// // ye server component hai, slug URL se aata hai
// export default async function RestaurantQrPage({ params }) {
//   // naye Next.js mein params ek Promise hai, isliye await
//   const { slug } = await params;

//   // app ka pehla hissa .env.local se, na mile to localhost
//   const baseUrl = process.env.APP_URL || "http://localhost:3000";

//   // restaurant ki details API se maango
//   const res = await fetch(`${baseUrl}/api/restaurants/${slug}`, {
//     cache: "no-store",
//   });

//   // restaurant nahi mila to 404 page
//   if (!res.ok) notFound();

//   // response ko JSON mein badlo
//   const restaurant = await res.json();

//   // har table ka link aur QR image yahan jama hoga
//   const tables = [];

//   // 1 se tableCount tak, har table ke liye ek QR
//   for (let n = 1; n <= restaurant.tableCount; n++) {
//     // customer jo link kholega: /r/slug/t/number
//     const link = `${baseUrl}/r/${restaurant.slug}/t/${n}`;
//     // link ko QR image (data URL) mein badlo
//     const qrImage = await QRCode.toDataURL(link, { width: 300, margin: 1 });
//     // list mein jodo
//     tables.push({ number: n, qrImage });
//   }

//   return (
//     // light grey background
//     <main className="min-h-screen bg-gray-100 p-4">
//       {/* page ka title */}
//       <h1 className="mb-4 text-center text-2xl font-extrabold text-gray-900">
//         {restaurant.name} · Table QR codes
//       </h1>

//       {/* cards ka grid: mobile pe 2, bade screen pe 3 */}
//       <div className="mx-auto grid max-w-4xl grid-cols-2 gap-4 md:grid-cols-3">
//         {tables.map((t) => (
//           <TableQrCard
//             key={t.number}
//             restaurantName={restaurant.name}
//             tableNumber={t.number}
//             qrImage={t.qrImage}
//           />
//         ))}
//       </div>
//     </main>
//   );
// }




// galat restaurant par 404, login nahi to login page par bhejne ke liye
import { notFound, redirect } from "next/navigation";
// link ko QR image mein badalne wali library
import QRCode from "qrcode";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// restaurant ka model
import Restaurant from "@/models/Restaurant";
// ek table ka QR card aur print button
import TableQrCard from "@/components/qr/TableQrCard";
import PrintButton from "@/components/admin/PrintButton";

// browser tab ka title
export const metadata = {
  title: "Table QR codes",
};

// QR page: sirf login wala owner, apne restaurant ke QR dekhta hai
export default async function AdminQrPage() {
  // login nahi hai to login page par
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // restaurant token ki id se dhundho, URL ke slug se nahi
  await dbConnect();
  const restaurant = await Restaurant.findById(owner.restaurantId).lean();
  if (!restaurant) notFound();

  // app ka pehla hissa .env.local ya Vercel se, na mile to localhost
  const baseUrl = process.env.APP_URL || "http://localhost:3000";

  // har table ka link aur QR image yahan jama hoga
  const tables = [];

  // 1 se tableCount tak, har table ke liye ek QR
  for (let n = 1; n <= restaurant.tableCount; n++) {
    // customer jo link kholega: /r/slug/t/number
    const link = `${baseUrl}/r/${restaurant.slug}/t/${n}`;
    // link ko QR image (data URL) mein badlo
    const qrImage = await QRCode.toDataURL(link, { width: 300, margin: 1 });
    // list mein jodo
    tables.push({ number: n, qrImage });
  }

  return (
    <div className="mx-auto max-w-4xl">
      {/* upar: title aur print button, print mein button chhup jata hai */}
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-gray-900">
            Table QR codes
          </h1>
          <p className="text-sm text-gray-500 print:hidden">
            Print these and place one on each table.
          </p>
        </div>
        <PrintButton />
      </div>

      {/* cards ka grid: mobile pe 2, bade screen pe 3, print mein 3 */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 print:grid-cols-3">
        {tables.map((t) => (
          <TableQrCard
            key={t.number}
            restaurantName={restaurant.name}
            tableNumber={t.number}
            qrImage={t.qrImage}
          />
        ))}
      </div>
    </div>
  );
}