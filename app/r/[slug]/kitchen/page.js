
// Ek line mein: ye kitchen ka darwaza hai.
//  Ye check karta hai ki restaurant asli hai ya nahi,
//  aur theek ho to KitchenBoard ko dikhata hai.



// galat restaurant par 404, login nahi to login page par bhejne ke liye
import { notFound, redirect } from "next/navigation";
// abhi kaun login hai
import { getCurrentOwner } from "@/lib/auth";
// kitchen ka poora board
import KitchenBoard from "@/components/kitchen/KitchenBoard";

// ye server component hai, slug URL se aata hai
export default async function KitchenPage({ params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { slug } = await params;

  // login nahi hai to login page par bhej do
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // app ka pehla hissa .env.local se, na mile to localhost
  const baseUrl = process.env.APP_URL || "http://localhost:3000";

  // restaurant ki details API se maango
  const res = await fetch(`${baseUrl}/api/restaurants/${slug}`, {
    cache: "no-store",
  });

  // restaurant nahi mila to 404 page
  if (!res.ok) notFound();

  // response ko JSON mein badlo
  const restaurant = await res.json();

  // ye owner kisi doosre restaurant ka hai to 404, kuch bataye bina
  if (String(restaurant._id) !== owner.restaurantId) notFound();

  // board ko restaurant ka slug aur naam do
  return (
    <KitchenBoard
      restaurantSlug={restaurant.slug}
      restaurantName={restaurant.name}
    />
  );
}