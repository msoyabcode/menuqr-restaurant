// raw response bhejne ke liye
import { NextResponse } from "next/server";
// galat _id pehchanne ke liye
import mongoose from "mongoose";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// photo ka model
import MenuImage from "@/models/MenuImage";

// customer ka browser photo maangega tab ye chalega, id URL se aati hai
export async function GET(request, { params }) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // naye Next.js mein params ek Promise hai, isliye await
    const { id } = await params;

    // galat _id ho to 404
    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // photo dhundho
    const image = await MenuImage.findById(id).lean();

    // nahi mili to 404
    if (!image) {
      return NextResponse.json({ error: "Photo not found" }, { status: 404 });
    }

    // photo ke bytes seedha wapas bhejo, sahi type ke saath
    // cache: photo kabhi badalti nahi, isliye browser ek saal tak yaad rakh sakta hai
    return new NextResponse(image.data.buffer ? Buffer.from(image.data.buffer) : image.data, {
      headers: {
        "Content-Type": image.contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch (error) {
    // koi bhi gadbad ho to server crash na kare
    console.error(error);
    return NextResponse.json({ error: "Could not load photo" }, { status: 500 });
  }
}