// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// database aur login ka kaam
import dbConnect from "@/lib/db";
import { getCurrentOwner } from "@/lib/auth";
// photo ka model
import MenuImage from "@/models/MenuImage";

// sirf ye 3 type allowed hain
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

// photo ka sabse bada size: 400 KB (byte mein)
const MAX_BYTES = 400 * 1024;

// owner photo upload karega tab ye chalega, photo seedha body mein aati hai
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // login nahi hai to 401
    const owner = await getCurrentOwner();
    if (!owner) {
      return NextResponse.json({ error: "Login required" }, { status: 401 });
    }

    // browser ne photo ka type kya bataya
    const contentType = request.headers.get("content-type") || "";

    // allowed type nahi to 400
    if (!ALLOWED_TYPES.includes(contentType)) {
      return NextResponse.json(
        { error: "Only JPEG, PNG or WebP photos are allowed" },
        { status: 400 }
      );
    }

    // photo ke bytes padho
    const bytes = Buffer.from(await request.arrayBuffer());

    // khali ya bahut badi photo ho to error
    if (bytes.length === 0) {
      return NextResponse.json({ error: "Photo is empty" }, { status: 400 });
    }
    if (bytes.length > MAX_BYTES) {
      return NextResponse.json(
        { error: "Photo is too large (max 400 KB)" },
        { status: 413 }
      );
    }

    // photo database mein save karo, restaurant token se aata hai
    const image = await MenuImage.create({
      restaurant: owner.restaurantId,
      contentType,
      data: bytes,
    });

    // photo ka link wapas bhejo, 201 = nayi cheez ban gayi
    return NextResponse.json(
      { url: `/api/images/${image._id}` },
      { status: 201 }
    );
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not upload photo" }, { status: 500 });
  }
}