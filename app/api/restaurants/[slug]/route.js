// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// restaurant ka model
import Restaurant from "@/models/Restaurant";

// params mein URL ka dynamic hissa (slug) aata hai
export async function GET(request, { params }) {
  // pehle database se connect karo
  await dbConnect();

  // naye Next.js mein params ek Promise hai, isliye await
  const { slug } = await params;

  // slug ko chhote akshar mein karke restaurant dhundho
  const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase() });

  // nahi mila to 404 error
  if (!restaurant) {
    return NextResponse.json({ error: "Restaurant is not found" }, { status: 404 });
  }

  // mil gaya to restaurant ki details wapas bhejo
  return NextResponse.json(restaurant);
}