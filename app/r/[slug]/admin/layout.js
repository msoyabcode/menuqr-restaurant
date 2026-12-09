// galat restaurant par 404, login nahi to login page par bhejne ke liye
import { notFound, redirect } from "next/navigation";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// restaurant ka model
import Restaurant from "@/models/Restaurant";
// left sidebar
import AdminSidebar from "@/components/admin/AdminSidebar";

// admin ke har page ko ye lapetta hai: slug URL se aata hai, children asli page hai
export default async function AdminLayout({ children, params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { slug } = await params;

  // login nahi hai to login page par bhej do
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // restaurant database se dhundho
  await dbConnect();
  const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase() }).lean();

  // restaurant na ho, ya ye owner kisi doosre restaurant ka ho to 404
  if (!restaurant || String(restaurant._id) !== owner.restaurantId) notFound();

  return (
    // grey background, bade screen par sidebar aur page ek row mein
    <div className="min-h-screen bg-gray-100 md:flex">
      <AdminSidebar
        restaurantSlug={restaurant.slug}
        restaurantName={restaurant.name}
      />
      {/* asli page yahan dikhta hai */}
      <div className="min-w-0 flex-1 p-4 md:p-8">{children}</div>
    </div>
  );
}