// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// menu items aur orders ke models
import MenuItem from "@/models/MenuItem";
import Order from "@/models/Order";

// GST ka rate 5% (abhi yahan aur CartSheet mein, baad mein ek jagah karenge)
const GST_RATE = 0.05;

// jab browser /api/orders par POST bhejega tab ye chalega
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // browser ne jo data bheja hai wo padho
    const { tableNumber, items } = await request.json();

    // items khali ho ya list hi na ho to error
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // har qty poora number aur 0 se zyada honi chahiye
    const qtyValid = items.every((i) => Number.isInteger(i.qty) && i.qty > 0);
    if (!qtyValid) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    // sirf _id ki list banao, database se in items ko ek saath maangne ke liye
    const ids = items.map((i) => i._id);

    // database se asli items lo, jo abhi available hain
    const menuItems = await MenuItem.find({
      _id: { $in: ids },
      isAvailable: true,
    });

    // order ke items banao: naam aur price database ka, qty browser ki
    const orderItems = [];
    for (const i of items) {
      // browser ke item ka asli menu item dhundho
      const found = menuItems.find((m) => String(m._id) === String(i._id));

      // nahi mila (hata diya gaya ya available nahi) to error
      if (!found) {
        return NextResponse.json(
          { error: "An item is no longer available" },
          { status: 404 }
        );
      }

      // list mein jodo
      orderItems.push({
        menuItem: found._id,
        name: found.name,
        price: found.price,
        qty: i.qty,
      });
    }

    // subtotal: price * qty ka jod, server ke price se
    const subtotal = orderItems.reduce((sum, o) => sum + o.price * o.qty, 0);
    // GST: 5%, poora number
    const gst = Math.round(subtotal * GST_RATE);
    // total: customer yahi dega
    const total = subtotal + gst;

    // order database mein save karo, table nahi aaya to abhi 5 maan lo
    const order = await Order.create({
      tableNumber: tableNumber || 5,
      items: orderItems,
      subtotal,
      gst,
      total,
    });

    // naya order wapas bhejo, 201 = nayi cheez ban gayi
    return NextResponse.json(order, { status: 201 });
  } catch (error) {
    // koi bhi gadbad (galat _id wagairah) ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not place order" }, { status: 500 });
  }
}




// Poora code kya karta hai

// Customer "Place order" dabata hai to browser server ko cart bhejta hai. Server browser par bharosa nahi karta, isliye 4 kaam karta hai:

// Check karta hai ki data sahi shape mein aaya hai ya nahi
// Database se asli items aur unke asli price nikaalta hai
// Order ke items banata hai (naam aur price database ka, sirf qty browser ki)
// Total nikaalke order save karta hai