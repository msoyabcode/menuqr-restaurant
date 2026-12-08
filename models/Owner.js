// mongoose import karo, model banane ke liye
import mongoose from "mongoose";

// schema = ek owner mein kaun se fields honge
const ownerSchema = new mongoose.Schema(
  {
    // ye owner kis restaurant ka hai (Restaurant ki _id)
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },

    // login ka email: unique (do owner ka same email nahi), chhote akshar, extra space hata do
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    // password ka hash, asli password nahi
    // select: false se ye field query mein default nahi aata, galti se bhi bahar nahi jayega
    passwordHash: { type: String, required: true, select: false },
  },
  // createdAt aur updatedAt apne aap
  { timestamps: true }
);

// model pehle se bana ho to wahi use karo, nahi to naya banao
export default mongoose.models.Owner || mongoose.model("Owner", ownerSchema);