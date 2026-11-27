// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// menu items aur restaurant ke models
import MenuItem from "@/models/MenuItem";
import Restaurant from "@/models/Restaurant";

// jab koi /api/menu kholega tab ye chalega
export async function GET(request) {
  // pehle database se connect karo
  await dbConnect();

  // URL se ?restaurant=... wali value nikaalo
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("restaurant");

  // shuruaat mein sirf available items maango
  const filter = { isAvailable: true };

  // agar restaurant ka slug diya hai
  if (slug) {
    // slug ko chhote akshar mein karke restaurant dhundho
    const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase() });

    // restaurant nahi mila to 404 error
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // ab sirf is restaurant ke items maango
    filter.restaurant = restaurant._id;
  }

  // filter ke hisaab se items lo
  const items = await MenuItem.find(filter);

  // items JSON mein wapas bhej do
  return NextResponse.json(items);
}