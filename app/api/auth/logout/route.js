// JSON response bhejne ke liye
import { NextResponse } from "next/server";
// cookie ka naam aur settings
import { AUTH_COOKIE_NAME, authCookieOptions } from "@/lib/auth";

// logout dabane par ye chalega
export async function POST() {
  const response = NextResponse.json({ ok: true });

  // cookie ko khali karke maxAge 0 kar do, browser use hata deta hai
  response.cookies.set(AUTH_COOKIE_NAME, "", { ...authCookieOptions, maxAge: 0 });

  return response;
}