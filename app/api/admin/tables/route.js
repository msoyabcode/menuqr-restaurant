// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// order ka model aur "khula order" ke rules
import Order from "@/models/Order";
import { openOrderFilter } from "@/lib/tableRules";

// kitchen screen khuli tables maangegi tab ye chalega
export async function GET() {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // is owner ke restaurant ke saare khule orders (sirf kaam ke fields)
    const orders = await Order.find({
      restaurant: owner.restaurantId,
      ...openOrderFilter(),
    })
      .select("tableNumber status total")
      .lean();

    // table ke hisaab se jama karo
    const tablesByNumber = {};
    for (const order of orders) {
      // is table ka pehla order ho to naya dabba banao
      if (!tablesByNumber[order.tableNumber]) {
        tablesByNumber[order.tableNumber] = {
          tableNumber: order.tableNumber,
          orderCount: 0,
          total: 0,
          allServed: true,
        };
      }
      const table = tablesByNumber[order.tableNumber];
      table.orderCount += 1;
      table.total += order.total;
      // ek bhi order serve nahi hua to table abhi clear nahi ho sakti
      if (order.status !== "served") table.allServed = false;
    }

    // table number ke hisaab se sajao
    const tables = Object.values(tablesByNumber).sort(
      (a, b) => a.tableNumber - b.tableNumber
    );

    return NextResponse.json(tables);
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not load tables" }, { status: 500 });
  }
}