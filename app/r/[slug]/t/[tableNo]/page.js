// galat link par 404 page dikhane ke liye
import { notFound } from "next/navigation";
// har request par naya page banao, purana yaad (cache) mat rakho
import { connection } from "next/server";
// restaurant aur menu padhne ke helper
import {
  getRestaurantBySlug,
  getAvailableMenuItems,
} from "@/lib/restaurantData";
// restaurant ka orange header
import RestaurantHeader from "@/components/restaurant/RestaurantHeader";
// menu, filter aur cart
import MenuWithFilter from "@/components/menu/MenuWithFilter";

// ye server component hai, URL ka dynamic hissa params mein aata hai
export default async function RestaurantTablePage({ params }) {
  // Next.js ko batao ki ye page har request par naya banna chahiye, taaki owner ke badlav turant dikhein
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

  // is restaurant ke available menu items seedha database se
  const items = await getAvailableMenuItems(restaurant.id);

  return (
    // poore page ka wrapper, light grey background
    <main className="min-h-screen bg-gray-100">
      {/* upar orange header, naam aur table URL se aate hain */}
      <RestaurantHeader restaurantName={restaurant.name} tableNo={table} />

      {/* content beech mein rahe */}
      <div className="mx-auto max-w-5xl">
        {/* filter, cards aur cart, restaurant aur table ki jankari saath */}
        <MenuWithFilter
          items={items}
          restaurantSlug={restaurant.slug}
          restaurantName={restaurant.name}
          tableNo={table}
          gstRate={restaurant.gstRate}
        />
      </div>
    </main>
  );
}