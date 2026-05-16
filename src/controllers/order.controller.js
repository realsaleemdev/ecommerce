import Order from "../models/order.model.js";

const ALLOWED_STATUS = ["pending", "paid", "cancelled"];

/**
 * Admin: list all orders, newest first. Populates user (name/email) and
 * product names so the admin can read at-a-glance.
 */
export const getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status && ALLOWED_STATUS.includes(status)) {
      filter.status = status;
    }

    const orders = await Order.find(filter)
      .sort({ createdAt: -1 })
      .populate("user", "name email")
      .populate("products.product", "name image price")
      .lean();

    // Aggregate counts per status so the UI can show badges without a 2nd call.
    const counts = await Order.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const summary = {
      total: 0,
      pending: 0,
      paid: 0,
      cancelled: 0,
    };
    for (const row of counts) {
      summary.total += row.count;
      if (summary[row._id] !== undefined) summary[row._id] = row.count;
    }

    res.json({ orders, summary });
  } catch (error) {
    console.error("getAllOrders error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin: change an order's status (e.g. mark COD order as paid after the
 * rider hands over the cash, or cancel a problematic order).
 */
export const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    if (!ALLOWED_STATUS.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    )
      .populate("user", "name email")
      .populate("products.product", "name image price");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json(order);
  } catch (error) {
    console.error("updateOrderStatus error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Authenticated user: list their own orders, newest first.
 */
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate("products.product", "name image price")
      .lean();
    res.json({ orders });
  } catch (error) {
    console.error("getMyOrders error:", error.message);
    res.status(500).json({ message: error.message });
  }
};
