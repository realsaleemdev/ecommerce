import mongoose from "mongoose";

const orderItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

/**
 * Shipping address captured at checkout. Validated server-side in
 * `placeOrder` before persisting.
 */
const shippingAddressSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    addressLine: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    province: { type: String, required: true, trim: true },
    zipCode: { type: String, required: true, trim: true },
    notes: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    // Human-readable sequential order number (1001, 1002, ...) generated
    // atomically from the Counter collection in placeOrder. The Mongo _id
    // is still the primary key; orderNumber is purely for display.
    orderNumber: { type: Number, unique: true, sparse: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    products: [orderItemSchema],
    totalAmount: { type: Number, required: true, min: 0 },
    shippingAddress: { type: shippingAddressSchema, required: true },
    paymentMethod: {
      type: String,
      enum: ["cod"],
      default: "cod",
      required: true,
    },
    status: {
      // For Cash-on-Delivery the order starts as "pending" and is moved to
      // "paid" by an admin once the rider hands over the cash. Analytics
      // counts only `paid` orders towards revenue, which matches real
      // accounting (cash isn't revenue until collected).
      type: String,
      enum: ["pending", "paid", "cancelled"],
      default: "pending",
    },
  },
  { timestamps: true }
);

const Order = mongoose.model("Order", orderSchema);
export default Order;
