// database se baat karne ke liye
import mongoose from "mongoose";

// database ka link .env.local se aata hai
if (!process.env.MONGODB_URI) {
  console.log("MONGODB_URI is missing in .env.local");
  process.exit(1);
}

// database se connect karo
await mongoose.connect(process.env.MONGODB_URI);

// jin orders mein paymentStatus field hai hi nahi (payment feature se pehle ke), unhe paid karo
const result = await mongoose.connection
  .collection("orders")
  .updateMany(
    { paymentStatus: { $exists: false } },
    { $set: { paymentStatus: "paid" } }
  );

// kitne orders badle
console.log(`Old orders marked as paid: ${result.modifiedCount}`);

// database band karo
await mongoose.disconnect();