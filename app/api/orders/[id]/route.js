// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// galat _id pehchanne ke liye
import mongoose from "mongoose";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// order ka model
import Order from "@/models/Order";
// order ke saath restaurant ka naam laane (populate) ke liye model registered hona chahiye
import Restaurant from "@/models/Restaurant";

// abhi kaun login hai
import { getCurrentOwner } from "@/lib/auth";

// har status ke baad sirf ye status aa sakta hai (served ke baad kuch nahi)
const NEXT_STATUS = {
  placed: "preparing",
  preparing: "ready",
  ready: "served",
};

// jab tracking page ek order ki detail maangega tab ye chalega, id URL se aati hai
export async function GET(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // naye Next.js mein params ek Promise hai, isliye await
    const { id } = await params;

    // galat _id ho to turant error
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    // order dhundho, aur restaurant ki sirf name aur slug saath laao
    const order = await Order.findById(id).populate("restaurant", "name slug");

    // order nahi mila to 404
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // order wapas bhejo
    return NextResponse.json(order);
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json(
      { error: "Could not load order" },
      { status: 500 },
    );
  }
}

// jab staff status badlega tab ye chalega, id URL se aati hai
export async function PATCH(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401, status sirf owner badal sakta hai
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // naye Next.js mein params ek Promise hai, isliye await
    const { id } = await params;

    // galat _id ho to turant error
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid order id" }, { status: 400 });
    }

    // browser ne jo naya status bheja hai wo padho
    const { status } = await request.json();

    // status nahi bheja to error
    if (!status) {
      return NextResponse.json(
        { error: "Status is required" },
        { status: 400 },
      );
    }

    // order database se dhundho
    const order = await Order.findById(id);

    // order nahi mila to 404
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // order is owner ke restaurant ka hona chahiye
    if (String(order.restaurant) !== owner.restaurantId) {
      return NextResponse.json({ error: "Not allowed" }, { status: 403 });
    }

    // is order ke liye agla valid status kaun sa hai
    const allowed = NEXT_STATUS[order.status];

    // agla status hai hi nahi (served ho chuka) ya bheja hua status alag hai, to error
    if (!allowed || allowed !== status) {
      return NextResponse.json(
        { error: `Cannot move order from ${order.status} to ${status}` },
        { status: 400 },
      );
    }

    // sab theek hai, status badlo aur save karo
    order.status = status;
    await order.save();

    // updated order wapas bhejo
    return NextResponse.json(order);
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json(
      { error: "Could not update order" },
      { status: 500 },
    );
  }
}
