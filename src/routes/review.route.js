import express from "express";
import {
  getProductReviews,
  createReview,
  deleteReview,
} from "../controllers/review.controller.js";
import { protectRoute } from "../middleware/auth.middleware.js";

const router = express.Router();

// Public list
router.get("/product/:productId", getProductReviews);
// Logged-in users only
router.post("/product/:productId", protectRoute, createReview);
// Owner or admin
router.delete("/:id", protectRoute, deleteReview);

export default router;
