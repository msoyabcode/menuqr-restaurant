// hamare components
import Header from "@/components/restaurant/RestaurantHeader";
import MenuWithFilter from "@/components/menu/MenuWithFilter";

// ye server component hai, isliye async ho sakta hai
export default async function Home() {
  // apni menu API se items maango
  const res = await fetch("http://localhost:3000/api/menu", {
    cache: "no-store",
  });
  // response ko JSON mein badlo
  const items = await res.json();

  return (
    // poore page ka wrapper, light grey background
    <main className="min-h-screen bg-gray-200">
      {/* sabse upar orange header */}
      <Header />

      {/* content beech mein rahe */}
      <div className="mx-auto max-w-5xl">
        {/* chips aur cards ab MenuWithFilter sambhalta hai */}
        <MenuWithFilter items={items} />
      </div>
    </main>
  );
}