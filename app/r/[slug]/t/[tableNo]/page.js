// galat link par 404 page dikhane ke liye
import { notFound } from "next/navigation";
// restaurant ka orange header
import RestaurantHeader from "@/components/restaurant/RestaurantHeader";
// menu, filter aur cart
import MenuWithFilter from "@/components/menu/MenuWithFilter";

// ye server component hai, URL ka dynamic hissa params mein aata hai
export default async function RestaurantTablePage({ params }) {
  // naye Next.js mein params ek Promise hai, isliye await
  const { slug, tableNo } = await params;

  // restaurant ki details API se maango
  const restaurantRes = await fetch(
    `http://localhost:3000/api/restaurants/${slug}`,
    { cache: "no-store" },
  );

  // restaurant nahi mila to 404 page
  if (!restaurantRes.ok) notFound();

  // response ko JSON mein badlo
  const restaurant = await restaurantRes.json();

  // URL ka table number text hota hai, use number mein badlo
  const table = Number(tableNo);

  // table poora number ho aur 1 se tableCount ke beech ho, warna 404 page
  if (!Number.isInteger(table) || table < 1 || table > restaurant.tableCount) {
    notFound();
  }

  // is restaurant ke menu items API se maango
  const menuRes = await fetch(
    `http://localhost:3000/api/menu?restaurant=${encodeURIComponent(slug)}`,
    { cache: "no-store" },
  );

  // response ko JSON mein badlo
  const items = await menuRes.json();

  return (
    // poore page ka wrapper, light grey background
    <main className="min-h-screen bg-gray-100">
      {/* upar orange header, ab naam aur table URL se aate hain */}
      <RestaurantHeader restaurantName={restaurant.name} tableNo={table} />

      {/* content beech mein rahe */}
      <div className="mx-auto max-w-5xl">
        {/* menu, filter aur cart, ab restaurant aur table ki jankari bhi saath */}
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
