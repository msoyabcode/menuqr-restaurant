// galat link par 404 page dikhane ke liye
import { notFound } from "next/navigation";
// har request par naya page banao, purana yaad (cache) mat rakho
import { connection } from "next/server";
// restaurant seedha database se padhne ka helper
import { getRestaurantBySlug } from "@/lib/restaurantData";
// orders ki list
import MyOrdersList from "@/components/tracking/MyOrdersList";

// browser tab ka title
export const metadata = {
  title: "My orders",
};

// ye server component hai, slug aur table number URL se aate hain
export default async function MyOrdersPage({ params }) {
  // Next.js ko batao ki ye page har request par naya banna chahiye
  await connection();

  // naye Next.js mein params ek Promise hai, isliye await
  const { slug, tableNo } = await params;

  // restaurant seedha database se, na mile to 404 page
  const restaurant = await getRestaurantBySlug(slug);
  if (!restaurant) notFound();

  // URL ka table number text hota hai, use number mein badlo
  const table = Number(tableNo);

  // table poora number ho aur 1 se tableCount ke beech ho, warna 404 page
  if (!Number.isInteger(table) || table < 1 || table > restaurant.tableCount) {
    notFound();
  }

  // list ko restaurant ka slug, naam aur table do, baaki kaam wo khud karega
  return (
    <MyOrdersList
      restaurantSlug={restaurant.slug}
      restaurantName={restaurant.name}
      tableNo={table}
    />
  );
}