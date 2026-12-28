// mongoose import karo, model banane ke liye
import mongoose from "mongoose";

// order ke andar ek item ka structure (ek item ka)
const orderItemSchema = new mongoose.Schema(
  {
    // kaun sa menu item tha (MenuItem ka _id)
    menuItem: { type: mongoose.Schema.Types.ObjectId, ref: "MenuItem" },
    // order ke waqt ka naam, menu badle to bhi purana order na badle
    name: { type: String, required: true },
    // order ke waqt ka price
    price: { type: Number, required: true },
    // kitne piece
    qty: { type: Number, required: true },
  },
  // har item ki alag _id nahi chahiye
  { _id: false },
);

// poore order ka structure (poore order ka)
const orderSchema = new mongoose.Schema(
  {
    // ye order kis restaurant ka hai (Restaurant ki _id), abhi required nahi
    restaurant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      required: true,
    },
    // kis table ka order hai
    tableNumber: { type: Number, required: true },
    // order ke items ki list
    items: [orderItemSchema],
    // bina tax ka total
    subtotal: { type: Number, required: true },
    // GST ki amount
    gst: { type: Number, required: true },
    // customer jo dega
    total: { type: Number, required: true },
    // order ki halat: sirf ye 4 values allow hain
    status: {
      type: String,
      enum: ["placed", "preparing", "ready", "served"],
      default: "placed",
    },
    // payment ki halat: pehle pending, payment verify hone ke baad hi paid
    paymentStatus: {
      type: String,
      enum: ["pending", "paid"],
      default: "pending",
    },
    // Razorpay ke order ki id, payment verify karte waqt kaam aati hai
    razorpayOrderId: { type: String },

    // Razorpay ki payment ki id, verify ke baad save hoti hai
    razorpayPaymentId: { type: String },

    // payment kab hua
    paidAt: { type: Date },

    // table clear hone par ye time lagta hai, tab tak order customer ki My orders list mein dikhta hai
    closedAt: { type: Date },
    
        // order serve hone ka time, isse 60 minute baad order apne aap band maana jata hai
    servedAt: { type: Date },
    
     // Razorpay ka webhook is order ke liye kab aaya (jaanchne ke liye)
    webhookReceivedAt: { type: Date },
  },
  // createdAt aur updatedAt apne aap
  { timestamps: true },
);

// model pehle se bana ho to wahi use karo, nahi to naya banao
export default mongoose.models.Order || mongoose.model("Order", orderSchema);
