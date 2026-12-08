// database se baat karne ke liye
import mongoose from "mongoose";
// password ko hash karne ke liye
import bcrypt from "bcryptjs";

// terminal se teen cheezein: restaurant ka slug, email, password
const [slug, email, password] = process.argv.slice(2);

// teen mein se koi kam ho to samjhao aur ruk jao
if (!slug || !email || !password) {
  console.log("Usage: npm run create-owner -- <restaurant-slug> <email> <password>");
  process.exit(1);
}

// chhota password nahi chalega
if (password.length < 8) {
  console.log("Password must be at least 8 characters");
  process.exit(1);
}

// database ka link .env.local se aata hai
if (!process.env.MONGODB_URI) {
  console.log("MONGODB_URI is missing in .env.local");
  process.exit(1);
}

async function main() {
  // database se connect karo
  await mongoose.connect(process.env.MONGODB_URI);
  const db = mongoose.connection;

  // slug se restaurant dhundho
  const restaurant = await db
    .collection("restaurants")
    .findOne({ slug: slug.toLowerCase() });

  // restaurant nahi mila to ruk jao
  if (!restaurant) {
    console.log(`Restaurant "${slug}" not found. Run /api/seed first.`);
    process.exit(1);
  }

  // password ko hash karo, 10 matlab kitni mehnat se hash ho (zyada = zyada safe aur slow)
  const passwordHash = await bcrypt.hash(password, 10);

  // abhi ka time
  const now = new Date();

  // is email ka owner hai to update karo (password badal jayega), nahi hai to naya banao
  await db.collection("owners").updateOne(
    { email: email.toLowerCase().trim() },
    {
      $set: { restaurant: restaurant._id, passwordHash, updatedAt: now },
      $setOnInsert: { createdAt: now },
    },
    { upsert: true }
  );

  // sirf email dikhao, password kabhi nahi
  console.log(`Owner saved: ${email} for ${restaurant.name}`);
}

// kuch bhi ho, aakhir mein database band karo
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());