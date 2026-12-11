// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// galat _id pehchanne ke liye
import mongoose from "mongoose";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// menu item ka model
import MenuItem from "@/models/MenuItem";
// photo ka model, photo ka link check karne ke liye
import MenuImage from "@/models/MenuImage";

// owner item ka price ya available badlega tab ye chalega, id URL se aati hai
export async function PATCH(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // naye Next.js mein params ek Promise hai, isliye await
    const { id } = await params;

    // galat _id ho to 400
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
    }

    // browser ne jo badlav bheje wo padho
    const body = await request.json();

    // sirf allowed fields yahan jama honge, baaki body ki cheezein ignore
    const updates = {};

    // available ON/OFF: sirf true ya false
    if ("isAvailable" in body) {
      if (typeof body.isAvailable !== "boolean") {
        return NextResponse.json({ error: "Invalid availability" }, { status: 400 });
      }
      updates.isAvailable = body.isAvailable;
    }

    // price: number ho, 0 se zyada, ek limit ke andar, poore rupaye mein
    if ("price" in body) {
      const price = Number(body.price);
      if (!Number.isFinite(price) || price <= 0 || price > 100000) {
        return NextResponse.json({ error: "Invalid price" }, { status: 400 });
      }
      updates.price = Math.round(price);
    }

        // photo ka link: sirf hamare apne photo API ka, aur wo photo is restaurant ki ho
    if ("image" in body) {
      // /api/images/ ke baad 24 akshar ki id hi allowed
      const match =
        typeof body.image === "string" &&
        /^\/api\/images\/([a-f0-9]{24})$/.exec(body.image);

      if (!match) {
        return NextResponse.json({ error: "Invalid photo" }, { status: 400 });
      }

      // ye photo database mein hai aur isi owner ke restaurant ki hai
      const photo = await MenuImage.exists({
        _id: match[1],
        restaurant: owner.restaurantId,
      });

      if (!photo) {
        return NextResponse.json({ error: "Photo not found" }, { status: 404 });
      }

      updates.image = body.image;
    }

    // koi allowed badlav nahi aaya
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "Nothing to update" }, { status: 400 });
    }

    // item dhundho aur badlo, lekin sirf is owner ke restaurant ka
    const item = await MenuItem.findOneAndUpdate(
      { _id: id, restaurant: owner.restaurantId },
      updates,
      { new: true }
    );

    // item nahi mila (ya doosre restaurant ka hai) to 404
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // badla hua item wapas bhejo
    return NextResponse.json(item);
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not update item" }, { status: 500 });
  }
}








// owner item hatayega tab ye chalega, id URL se aati hai
export async function DELETE(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // naye Next.js mein params ek Promise hai, isliye await
    const { id } = await params;

    // galat _id ho to 400
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Invalid item id" }, { status: 400 });
    }

    // item hatao, lekin sirf is owner ke restaurant ka
    const item = await MenuItem.findOneAndDelete({
      _id: id,
      restaurant: owner.restaurantId,
    });

    // nahi mila (ya doosre restaurant ka hai) to 404
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // ho gaya
    return NextResponse.json({ ok: true });
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not delete item" }, { status: 500 });
  }
}