import express from "express";
import {
  getAllOrders,
  updateOrderStatus,
  getMyOrders,
} from "../controllers/order.controller.js";
import { protectRoute, adminRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

// Authenticated user — their own orders
router.get("/me", protectRoute, getMyOrders);

// Admin — all orders + status changes
router.get("/", protectRoute, adminRoute, getAllOrders);
router.patch("/:id/status", protectRoute, adminRoute, updateOrderStatus);

export default router;
