// login nahi to login page par bhejne ke liye
import { redirect } from "next/navigation";
// database, login aur menu item
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
import MenuItem from "@/models/MenuItem";
// list wala component
import MenuManager from "@/components/admin/MenuManager";

// browser tab ka title
export const metadata = {
  title: "Menu items",
};

// menu page: items server par database se aate hain
export default async function AdminMenuPage() {
  // login nahi hai to login page par
  const owner = await getCurrentOwner();
  if (!owner) redirect("/login");

  // sirf is owner ke restaurant ke saare items, band wale bhi
  await dbConnect();
  const docs = await MenuItem.find({ restaurant: owner.restaurantId })
    .sort({ category: 1, name: 1 })
    .lean();

  // browser ko bhejne ke liye plain data (ObjectId text mein badalna zaroori hai)
  const items = docs.map((d) => ({
    id: String(d._id),
    name: d.name,
    category: d.category || "",
    price: d.price,
    image: d.image || "",
    isVeg: d.isVeg,
    isAvailable: d.isAvailable,
  }));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="mb-1 text-2xl font-extrabold text-gray-900">Menu items</h1>
      <p className="mb-5 text-sm text-gray-500">
        Switch an item off when it is sold out. Customers stop seeing it
        straight away.
      </p>
      <MenuManager initialItems={items} />
    </div>
  );
}