// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// password match karne ke liye
import bcrypt from "bcryptjs";
// database connect karne wala helper
import dbConnect from "@/lib/db";
// token aur cookie ka kaam
import { AUTH_COOKIE_NAME, authCookieOptions, signOwnerToken } from "@/lib/auth";
// owner aur restaurant ke models (populate ke liye Restaurant bhi chahiye)
import Owner from "@/models/Owner";
import Restaurant from "@/models/Restaurant";

// login form ka data aane par ye chalega
export async function POST(request) {
  try {
    // pehle database se connect karo
    await dbConnect();

    // email aur password padho
    const { email, password } = await request.json();

    // dono text hone chahiye
    if (typeof email !== "string" || typeof password !== "string" || !email || !password) {
      return NextResponse.json(
        { error: "Email and password are required" },
        { status: 400 }
      );
    }

    // owner dhundho, passwordHash default mein chhupa hai isliye +passwordHash se maango, restaurant ka slug bhi laao
    const owner = await Owner.findOne({ email: email.toLowerCase().trim() })
      .select("+passwordHash")
      .populate("restaurant", "slug");

    // owner ho aur password ka hash match kare, warna dono case mein ek hi message
    const isPasswordCorrect =
      owner && (await bcrypt.compare(password, owner.passwordHash));

    if (!isPasswordCorrect) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    // sab sahi, token banao aur cookie mein rakho
    const token = signOwnerToken(owner);
    const response = NextResponse.json({
      ok: true,
      // login ke baad kis restaurant ke kitchen par bhejna hai
      restaurantSlug: owner.restaurant.slug,
    });
    response.cookies.set(AUTH_COOKIE_NAME, token, authCookieOptions);

    return response;
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not log in" }, { status: 500 });
  }
}