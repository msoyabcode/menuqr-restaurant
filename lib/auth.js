// token banane aur check karne ke liye
import jwt from "jsonwebtoken";
// cookie padhne ke liye (server par)
import { cookies } from "next/headers";

// cookie ka naam
export const AUTH_COOKIE_NAME = "menuqr_token";

// login kitne din chalega (7 din, second mein)
const MAX_AGE_SECONDS = 7 * 24 * 60 * 60;

// token par sign karne ki chaabi .env.local se, na mile to turant error
function getSecret() {
  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing in .env.local");
  }
  return process.env.JWT_SECRET;
}

// cookie ki settings: httpOnly se JavaScript nahi padh sakti, secure se live par sirf https
export const authCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/",
  maxAge: MAX_AGE_SECONDS,
};

// owner ke liye token banao, andar owner aur restaurant ki id
export function signOwnerToken(owner) {
  return jwt.sign(
    {
      ownerId: String(owner._id),
      restaurantId: String(owner.restaurant._id || owner.restaurant),
    },
    getSecret(),
    { expiresIn: MAX_AGE_SECONDS }
  );
}

// abhi login kaun hai: cookie se token padho, sahi ho to {ownerId, restaurantId}, warna null
export async function getCurrentOwner() {
  // naye Next.js mein cookies() ko await karna padta hai
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;

  // cookie hai hi nahi
  if (!token) return null;

  try {
    // token sahi aur purana na ho to uska data wapas do
    const payload = jwt.verify(token, getSecret());
    return { ownerId: payload.ownerId, restaurantId: payload.restaurantId };
  } catch (error) {
    // galat ya expire token
    return null;
  }
}