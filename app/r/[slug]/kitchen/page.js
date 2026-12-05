
// Ek line mein: ye kitchen ka darwaza hai.
//  Ye check karta hai ki restaurant asli hai ya nahi,
//  aur theek ho to KitchenBoard ko dikhata hai.



// galat restaurant par 404 page dikhane ke liye
import { notFound } from "next/navigation";
// kitchen ka poora board (orders, tabs, columns)
import KitchenBoard from "@/components/kitchen/KitchenBoard";

// ye server component hai, slug URL se aata hai
export default async function KitchenPage({ params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { slug } = await params;

  // app ka pehla hissa .env se (Vercel par APP_URL), na mile to localhost
const baseUrl = process.env.APP_URL || "http://localhost:3000";

  // restaurant ki details API se maango
  const res = await fetch(`${baseUrl}/api/restaurants/${slug}`, {
    cache: "no-store",
  });

  // restaurant nahi mila to 404 page
  if (!res.ok) notFound();

  // response ko JSON mein badlo
  const restaurant = await res.json();

  // board ko restaurant ka slug aur naam do, baaki kaam wo khud karega
  return (
    <KitchenBoard
      restaurantSlug={restaurant.slug}
      restaurantName={restaurant.name}
    />
  );
}