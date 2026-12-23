// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// order ka model aur "khula order" ke rules
import Order from "@/models/Order";
import { openOrderFilter } from "@/lib/tableRules";

// staff "Clear table" dabayega tab ye chalega, table number URL se aata hai
export async function POST(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // naye Next.js mein params ek Promise hai, isliye await
    const { tableNo } = await params;
    const table = Number(tableNo);

    // table poora number hona chahiye
    if (!Number.isInteger(table) || table < 1) {
      return NextResponse.json({ error: "Invalid table number" }, { status: 400 });
    }

    // is owner ke restaurant ki is table ke khule orders
    const openOnTable = {
      restaurant: owner.restaurantId,
      tableNumber: table,
      ...openOrderFilter(),
    };

    // koi order abhi serve nahi hua to table clear nahi ho sakti
    const inProgress = await Order.countDocuments({
      ...openOnTable,
      status: { $ne: "served" },
    });
    if (inProgress > 0) {
      return NextResponse.json(
        { error: "Some orders on this table are still in progress" },
        { status: 409 }
      );
    }

    // serve ho chuke saare orders par band hone ka time lagao
    const result = await Order.updateMany(
      { ...openOnTable, status: "served" },
      { closedAt: new Date() }
    );

    // koi khula order mila hi nahi
    if (result.modifiedCount === 0) {
      return NextResponse.json(
        { error: "No open orders on this table" },
        { status: 404 }
      );
    }

    // kitne orders band hue
    return NextResponse.json({ ok: true, closedCount: result.modifiedCount });
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not clear table" }, { status: 500 });
  }
}