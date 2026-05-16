import Coupon from "../models/coupon.model.js";
import Order from "../models/order.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import { nextSequence } from "../models/counter.model.js";

const SUPPORTED_PAYMENT_METHODS = ["cod"];

const REQUIRED_ADDRESS_FIELDS = [
  "fullName",
  "phone",
  "addressLine",
  "city",
  "province",
  "zipCode",
];

/**
 * Validate the shipping address sub-object sent from the client.
 * Returns either { ok: true, address } or { ok: false, message }.
 */
function validateShippingAddress(raw) {
  if (!raw || typeof raw !== "object") {
    return { ok: false, message: "Shipping address is required" };
  }
  const cleaned = {};
  for (const field of REQUIRED_ADDRESS_FIELDS) {
    const value = typeof raw[field] === "string" ? raw[field].trim() : "";
    if (!value) {
      return { ok: false, message: `Shipping address: ${field} is required` };
    }
    cleaned[field] = value;
  }
  // Phone: digits/+/-/space only, 7-20 chars after stripping spaces.
  const phoneDigits = cleaned.phone.replace(/[\s-]/g, "");
  if (!/^\+?\d{7,20}$/.test(phoneDigits)) {
    return { ok: false, message: "Please enter a valid phone number" };
  }
  // ZIP: 3-10 alphanumerics (Pakistan is 5 digits, but be permissive).
  if (!/^[A-Za-z0-9-]{3,10}$/.test(cleaned.zipCode)) {
    return { ok: false, message: "Please enter a valid ZIP / postal code" };
  }
  cleaned.notes =
    typeof raw.notes === "string" ? raw.notes.trim().slice(0, 500) : "";
  return { ok: true, address: cleaned };
}

/**
 * Place an order with Cash-on-Delivery (no payment gateway integration).
 *
 * Flow:
 *  - Validate cart items against DB (price comes from DB, never from client)
 *  - Validate shipping address + payment method
 *  - Apply coupon if provided & valid for this user
 *  - Create Order (status="pending" for COD until rider collects cash)
 *  - Disable used coupon
 *  - Empty server-side cart
 *  - If total > $200, generate a 10% off "GIFT****" coupon for next purchase
 */
export const placeOrder = async (req, res) => {
  try {
    const { products, couponCode, shippingAddress, paymentMethod } = req.body;

    if (!Array.isArray(products) || products.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    // Payment method validation
    const method = (paymentMethod || "cod").toLowerCase();
    if (!SUPPORTED_PAYMENT_METHODS.includes(method)) {
      return res
        .status(400)
        .json({ message: `Unsupported payment method: ${paymentMethod}` });
    }

    // Shipping address validation
    const addressCheck = validateShippingAddress(shippingAddress);
    if (!addressCheck.ok) {
      return res.status(400).json({ message: addressCheck.message });
    }

    // Re-fetch authoritative product data from DB so totals can't be tampered with.
    const ids = products.map((p) => p._id);
    const dbProducts = await Product.find({ _id: { $in: ids } });
    const byId = new Map(dbProducts.map((p) => [String(p._id), p]));

    let subtotal = 0;
    const orderItems = [];
    for (const item of products) {
      const dbProd = byId.get(String(item._id));
      if (!dbProd) {
        return res
          .status(400)
          .json({ message: `Product not found: ${item._id}` });
      }
      const quantity = Math.max(1, Number(item.quantity) || 1);
      subtotal += dbProd.price * quantity;
      orderItems.push({
        product: dbProd._id,
        quantity,
        price: dbProd.price,
      });
    }

    // Apply coupon (server-side validated)
    let appliedCoupon = null;
    if (couponCode) {
      appliedCoupon = await Coupon.findOne({
        code: couponCode.toUpperCase(),
        userId: req.user._id,
        isActive: true,
      });
    }
    let total = subtotal;
    if (appliedCoupon) {
      total = subtotal - subtotal * (appliedCoupon.discountPercentage / 100);
    }

    // Atomically allocate a human-readable order number (1001, 1002, ...).
    let orderNumber = null;
    try {
      orderNumber = await nextSequence("orderNumber");
    } catch (err) {
      console.warn("[order] failed to allocate orderNumber:", err.message);
    }

    // Create order — for COD the status starts as "pending"; admin can flip
    // it to "paid" when the rider hands over the cash.
    const order = await Order.create({
      orderNumber,
      user: req.user._id,
      products: orderItems,
      totalAmount: Number(total.toFixed(2)),
      shippingAddress: addressCheck.address,
      paymentMethod: method,
      status: "pending",
    });

    // Decrement stock for each ordered item (best-effort; we don't fail the
    // whole order if a product was deleted mid-flight).
    await Promise.all(
      orderItems.map((item) =>
        Product.updateOne(
          { _id: item.product, stock: { $gte: item.quantity } },
          { $inc: { stock: -item.quantity } }
        ).catch((err) =>
          console.warn(
            `[order] stock decrement failed for ${item.product}:`,
            err.message
          )
        )
      )
    );

    // Disable used coupon (one-time use)
    if (appliedCoupon) {
      appliedCoupon.isActive = false;
      await appliedCoupon.save();
    }

    // Empty server-side cart
    await User.findByIdAndUpdate(req.user._id, { cartItems: [] });

    // Reward: order > $200 → generate 10% off coupon for next purchase
    let newCoupon = null;
    if (order.totalAmount > 200) {
      // Replace any existing coupon for that user (model has unique userId)
      await Coupon.findOneAndDelete({ userId: req.user._id });
      newCoupon = await Coupon.create({
        code: "GIFT" + Math.random().toString(36).substring(2, 8).toUpperCase(),
        discountPercentage: 10,
        expirationDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        userId: req.user._id,
      });
    }

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      orderId: order._id,
      orderNumber: order.orderNumber,
      totalAmount: order.totalAmount,
      paymentMethod: order.paymentMethod,
      status: order.status,
      shippingAddress: order.shippingAddress,
      newCoupon: newCoupon
        ? {
            code: newCoupon.code,
            discountPercentage: newCoupon.discountPercentage,
            expirationDate: newCoupon.expirationDate,
          }
        : null,
    });
  } catch (error) {
    console.error("placeOrder error:", error.message);
    res.status(500).json({ message: error.message });
  }
};
