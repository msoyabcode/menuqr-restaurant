// Poora code kya karta hai

// Customer "Place order" dabata hai to browser server ko cart bhejta hai. Server browser par bharosa nahi karta, isliye 4 kaam karta hai:

// Check karta hai ki data sahi shape mein aaya hai ya nahi
// Database se asli items aur unke asli price nikaalta hai
// Order ke items banata hai (naam aur price database ka, sirf qty browser ki)
// Total nikaalke order save karta hai

// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// menu item, order aur restaurant ke models
import MenuItem from "@/models/MenuItem";
import Order from "@/models/Order";
import Restaurant from "@/models/Restaurant";
// abhi kaun login hai
import { getCurrentOwner } from "@/lib/auth";
// Razorpay se baat karne wala helper
import { getRazorpay } from "@/lib/razorpay";
// "khula order" ke rules
import { openOrderFilter } from "@/lib/tableRules";


// jab browser /api/orders par POST bhejega tab ye chalega
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // browser ne jo data bheja hai wo padho
    const { restaurantSlug, tableNumber, items } = await request.json();

    // restaurant ka slug nahi aaya to error
    if (!restaurantSlug) {
      return NextResponse.json(
        { error: "Restaurant is required" },
        { status: 400 },
      );
    }

    // slug se restaurant dhundho
    const restaurant = await Restaurant.findOne({
      slug: String(restaurantSlug).toLowerCase(),
    });

    // restaurant nahi mila to 404
    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found" },
        { status: 404 },
      );
    }

    // table number ko number mein badlo
    const table = Number(tableNumber);

    // table poora number ho aur 1 se tableCount ke beech ho
    if (
      !Number.isInteger(table) ||
      table < 1 ||
      table > restaurant.tableCount
    ) {
      return NextResponse.json(
        { error: "Invalid table number" },
        { status: 400 },
      );
    }

    // items khali ho ya list hi na ho to error
    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json({ error: "Cart is empty" }, { status: 400 });
    }

    // har qty poora number aur 0 se zyada honi chahiye
    const qtyValid = items.every((i) => Number.isInteger(i.qty) && i.qty > 0);
    if (!qtyValid) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }

    // sirf _id ki list banao
    const ids = items.map((i) => i._id);

    // database se asli items lo: isi restaurant ke aur available
    const menuItems = await MenuItem.find({
      _id: { $in: ids },
      restaurant: restaurant._id,
      isAvailable: true,
    });

    // order ke items banao: naam aur price database ka, qty browser ki
    const orderItems = [];
    for (const i of items) {
      // browser ke item ka asli menu item dhundho
      const found = menuItems.find((m) => String(m._id) === String(i._id));

      // nahi mila (dusre restaurant ka ya hata diya gaya) to error
      if (!found) {
        return NextResponse.json(
          { error: "An item is no longer available" },
          { status: 404 },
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

    // customer ne jo price dekha tha aur database ka price alag ho to order mat banao
    const changedPrices = [];
    for (const i of items) {
      // is item ka asli menu item
      const found = menuItems.find((m) => String(m._id) === String(i._id));

      // customer ne price bheja hai aur wo database se alag hai
      if (i.price !== undefined && Number(i.price) !== found.price) {
        changedPrices.push({ _id: String(found._id), price: found.price });
      }
    }

    // koi bhi price badla ho to 409 ke saath naye prices wapas
    if (changedPrices.length > 0) {
      return NextResponse.json(
        {
          error: "Some prices have changed. Please review your order.",
          updatedPrices: changedPrices,
        },
        { status: 409 },
      );
    }

    // subtotal: price * qty ka jod
    const subtotal = orderItems.reduce((sum, o) => sum + o.price * o.qty, 0);
    // GST: is restaurant ke rate se, poora number
    const gst = Math.round(subtotal * restaurant.gstRate);
    // total: customer yahi dega
    const total = subtotal + gst;
    // order pehle "pending" banta hai, payment verify hone tak kitchen ko nahi dikhega
    const order = await Order.create({
      restaurant: restaurant._id,
      tableNumber: table,
      items: orderItems,
      subtotal,
      gst,
      total,
      paymentStatus: "pending",
    });

    // Razorpay mein payment ka order banao, amount paise mein (rupaye x 100)
    let razorpayOrder;
    try {
      razorpayOrder = await getRazorpay().orders.create({
        amount: total * 100,
        currency: "INR",
        // hamare order ki id, dashboard mein pehchanne ke liye
        receipt: String(order._id),
      });
    } catch (paymentError) {
      // payment shuru nahi ho paya: bekaar pending order hata do
      console.error(paymentError);
      await Order.findByIdAndDelete(order._id);
      return NextResponse.json(
        { error: "Could not start payment. Please try again." },
        { status: 502 },
      );
    }

    // Razorpay ki id apne order mein save karo
    order.razorpayOrderId = razorpayOrder.id;
    await order.save();

    // order ka data wapas bhejo, saath mein payment window ke liye zaroori jankari
    return NextResponse.json(
      {
        ...order.toObject(),
        payment: {
          razorpayOrderId: razorpayOrder.id,
          amount: razorpayOrder.amount,
          currency: razorpayOrder.currency,
        },
      },
      { status: 201 },
    );
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json(
      { error: "Could not place order" },
      { status: 500 },
    );
  }
}







// jab koi /api/orders par GET bhejega (kitchen page orders maangega) tab ye chalega
export async function GET(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401, kitchen ki list sirf owner dekh sakta hai
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // URL se ?restaurant=... wali value nikaalo
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get("restaurant");

    // slug nahi diya to error, kyunki bina restaurant ke orders nahi de sakte
    if (!slug) {
      return NextResponse.json(
        { error: "Restaurant is required" },
        { status: 400 },
      );
    }

    // slug se restaurant dhundho
    const restaurant = await Restaurant.findOne({ slug: slug.toLowerCase() });

    // restaurant nahi mila to 404
    if (!restaurant) {
      return NextResponse.json(
        { error: "Restaurant not found" },
        { status: 404 },
      );
    }

    // ye owner doosre restaurant ka hai to 403
    if (String(restaurant._id) !== owner.restaurantId) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }
        // is restaurant ke saare khule orders (serve hue bhi), ye ginne ke liye ki table ka kaunsa order hai
    const openOrders = await Order.find({
      restaurant: restaurant._id,
      ...openOrderFilter(),
    })
      .select("tableNumber createdAt")
      .sort({ createdAt: 1 })
      .lean();

    // har order ko uska number do: us table ka 1st, 2nd, 3rd order
    const countByTable = {};
    const roundById = {};
    for (const o of openOrders) {
      countByTable[o.tableNumber] = (countByTable[o.tableNumber] || 0) + 1;
      roundById[String(o._id)] = countByTable[o.tableNumber];
    }

    // kitchen ke liye wo orders jo paid hain aur abhi serve nahi hue, purana pehle
    const activeOrders = await Order.find({
      restaurant: restaurant._id,
      paymentStatus: "paid",
      status: { $in: ["placed", "preparing", "ready"] },
    })
      .sort({ createdAt: 1 })
      .lean();

    // har order ke saath uska number bhi bhejo, mila nahi (bahut purana) to 1
    return NextResponse.json(
      activeOrders.map((o) => ({
        ...o,
        tableRound: roundById[String(o._id)] || 1,
      }))
    );

    // orders ki list JSON mein wapas bhejo
    return NextResponse.json(orders);
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json(
      { error: "Could not load orders" },
      { status: 500 },
    );
  }
}
