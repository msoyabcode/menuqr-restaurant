// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// menu item ka model
import MenuItem from "@/models/MenuItem";


// owner naya item jodega tab ye chalega
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // form ka data padho
    const body = await request.json();

    // naam: text ho, khali na ho, 80 akshar se zyada na ho
    const name = typeof body.name === "string" ? body.name.trim() : "";
    if (!name || name.length > 80) {
      return NextResponse.json(
        { error: "Name is required (up to 80 characters)" },
        { status: 400 }
      );
    }

    // price: number ho, 0 se zyada, limit ke andar
    const price = Number(body.price);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) {
      return NextResponse.json({ error: "Invalid price" }, { status: 400 });
    }

    // veg ya non-veg: sirf true ya false
    if (typeof body.isVeg !== "boolean") {
      return NextResponse.json({ error: "Choose Veg or Non-veg" }, { status: 400 });
    }

    // prep time: khali ho to 15 minute, warna 1 se 120 ke beech
    const prepTime = body.prepTime === "" || body.prepTime == null ? 15 : Number(body.prepTime);
    if (!Number.isFinite(prepTime) || prepTime < 1 || prepTime > 120) {
      return NextResponse.json({ error: "Invalid prep time" }, { status: 400 });
    }

    // category aur description: text ho to chhota karke, warna khali
    const category = typeof body.category === "string" ? body.category.trim().slice(0, 40) : "";
    const description = typeof body.description === "string" ? body.description.trim().slice(0, 200) : "";

    // item banao, restaurant token se aata hai, body se nahi
    const item = await MenuItem.create({
      restaurant: owner.restaurantId,
      name,
      description,
      price: Math.round(price),
      category,
      isVeg: body.isVeg,
      prepTime: Math.round(prepTime),
    });

    // list ko jo shape chahiye wahi wapas bhejo, 201 = nayi cheez ban gayi
    return NextResponse.json(
      {
        id: String(item._id),
        name: item.name,
        category: item.category || "",
        price: item.price,
        image: item.image || "",
        isVeg: item.isVeg,
        isAvailable: item.isAvailable,
      },
      { status: 201 }
    );
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not add item" }, { status: 500 });
  }
}