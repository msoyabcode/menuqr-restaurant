
// mongoose import karo, model banane ke liye
import mongoose from "mongoose";

// schema = ek photo ke saath kya kya save hoga
const menuImageSchema = new mongoose.Schema(
  {
    // ye photo kis restaurant ki hai
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },

    // photo ka type: jpeg, png ya webp, aur kuch nahi
    contentType: {
      type: String,
      required: true,
      enum: ["image/jpeg", "image/png", "image/webp"],
    },

    // photo ka asli data (bytes)
    data: { type: Buffer, required: true },
  },
  // createdAt aur updatedAt apne aap
  { timestamps: true }
);

// model pehle se bana ho to wahi use karo, nahi to naya banao
export default mongoose.models.MenuImage ||
  mongoose.model("MenuImage", menuImageSchema);