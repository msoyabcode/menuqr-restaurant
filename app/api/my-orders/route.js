// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// galat _id pehchanne ke liye
import mongoose from "mongoose";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// order aur restaurant ke models
import Order from "@/models/Order";
import Restaurant from "@/models/Restaurant";

// order ki yaad kitni der: 6 ghante, phone ki yaadasht jitni hi
const MAX_AGE_MS = 6 * 60 * 60 * 1000;

// ek baar mein zyada se zyada kitni ids
const MAX_IDS = 10;

// customer ka phone apni saved ids bhejega tab ye chalega
export async function GET(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // URL se restaurant ka slug aur ids ki list (comma se alag) nikaalo
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("restaurant");
    const idsText = searchParams.get("ids") || "";

    // slug nahi diya to error
    if (!slug) {
      return NextResponse.json({ error: "Restaurant is required" }, { status: 400 });
    }

    // slug se restaurant dhundho
    const restaurant = await Restaurant.findOne({
      slug: slug.toLowerCase(),
    }).lean();

    // restaurant nahi mila to 404
    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // ids ko alag karo, galat hata do, duplicate hata do, 10 tak rakho
    const ids = [
      ...new Set(
        idsText
          .split(",")
          .map((id) => id.trim())
          .filter((id) => mongoose.isValidObjectId(id))
      ),
    ].slice(0, MAX_IDS);

    // koi sahi id nahi mili to khali jawab
    if (ids.length === 0) {
      return NextResponse.json({ orders: [], closedIds: [] });
    }

    // in ids ke wo orders jo isi restaurant ke hain aur paid hain, naya pehle
    const found = await Order.find({
      _id: { $in: ids },
      restaurant: restaurant._id,
      paymentStatus: "paid",
    })
      .sort({ createdAt: -1 })
      .lean();

    // 6 ghante pehle ka time
    const cutoff = Date.now() - MAX_AGE_MS;

    // khule orders: table clear nahi hui aur 6 ghante se purane nahi
    const openOrders = found.filter(
      (o) => !o.closedAt && new Date(o.createdAt).getTime() >= cutoff
    );
    const openIds = openOrders.map((o) => String(o._id));

    // jo ids khule nahi hain (band, purane ya mile hi nahi), phone inhe hata dega
    const closedIds = ids.filter((id) => !openIds.includes(id));

    // customer ko sirf wahi jankari do jo dikhani hai
    const orders = openOrders.map((o) => ({
      id: String(o._id),
      tableNumber: o.tableNumber,
      status: o.status,
      total: o.total,
      createdAt: new Date(o.createdAt).toISOString(),
      items: o.items.map((i) => ({ name: i.name, qty: i.qty })),
    }));

    // khule orders aur band ho chuki ids wapas bhejo
    return NextResponse.json({ orders, closedIds });
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not load orders" }, { status: 500 });
  }
}