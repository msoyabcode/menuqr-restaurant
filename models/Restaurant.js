// mongoose import karo, model banane ke liye
import mongoose from "mongoose";

// schema = ek restaurant mein kaun se fields honge
const restaurantSchema = new mongoose.Schema(
  {
    // restaurant ka naam, jaise "Spice Route Cafe"
    name: { type: String, required: true },

    // URL wala chhota naam, jaise "spice-route"
    // unique: do restaurants ka same slug nahi ho sakta
    // lowercase: hamesha chhote akshar mein save hoga
    slug: { type: String, required: true, unique: true, lowercase: true },

    // paise ka sign, India ke liye ₹, Dubai ke liye AED
    currency: { type: String, default: "₹" },

    // tax ka rate, 0.05 matlab 5% (GST ya VAT)
    gstRate: { type: Number, default: 0.05 },

    // restaurant mein kitne table hain
    tableCount: { type: Number, default: 10 },
  },
  // createdAt aur updatedAt apne aap ban jayenge
  { timestamps: true }
);

// model pehle se bana ho to wahi use karo, nahi to naya banao (Next.js reload ke liye)
export default mongoose.models.Restaurant || mongoose.model("Restaurant", restaurantSchema);