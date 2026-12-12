
// Ek line mein: ye kitchen ka darwaza hai.
//  Ye check karta hai ki restaurant asli hai ya nahi,
//  aur theek ho to KitchenBoard ko dikhata hai.


// galat restaurant par 404, login nahi to login page par bhejne ke liye
import { notFound, redirect } from "next/navigation";
// abhi kaun login hai
import { getCurrentOwner } from "@/lib/auth";
// restaurant seedha database se padhne ka helper
import { getRestaurantBySlug } from "@/lib/restaurantData";
// kitchen ka poora board
import KitchenBoard from "@/components/kitchen/KitchenBoard";

// ye server component hai, slug URL se aata hai
export default async function KitchenPage({ params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { slug } = await params;

  // login nahi hai to login page par bhej do
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // restaurant seedha database se
  const restaurant = await getRestaurantBySlug(slug);

  // restaurant na ho, ya ye owner kisi doosre restaurant ka ho to 404
  if (!restaurant || restaurant.id !== owner.restaurantId) notFound();

  // board ko restaurant ka slug aur naam do
  return (
    <KitchenBoard
      restaurantSlug={restaurant.slug}
      restaurantName={restaurant.name}
    />
  );
}