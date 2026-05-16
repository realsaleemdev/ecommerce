import mongoose from "mongoose";
import Review from "../models/review.model.js";
import Product from "../models/product.model.js";
import Order from "../models/order.model.js";

/**
 * Recompute a product's `averageRating` and `reviewCount` from its reviews.
 * Called after create/delete so list/detail views stay accurate.
 */
async function refreshProductRating(productId) {
  const agg = await Review.aggregate([
    { $match: { product: new mongoose.Types.ObjectId(productId) } },
    {
      $group: {
        _id: "$product",
        averageRating: { $avg: "$rating" },
        reviewCount: { $sum: 1 },
      },
    },
  ]);
  const stats = agg[0] || { averageRating: 0, reviewCount: 0 };
  await Product.findByIdAndUpdate(productId, {
    averageRating: Number((stats.averageRating || 0).toFixed(2)),
    reviewCount: stats.reviewCount || 0,
  });
}

/**
 * Public: list reviews for a product, newest first. Includes reviewer's
 * display name and the verifiedPurchase flag (already cached on the doc).
 */
export const getProductReviews = async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const reviews = await Review.find({ product: productId })
      .sort({ createdAt: -1 })
      .populate("user", "name")
      .lean();
    res.json({ reviews });
  } catch (error) {
    console.error("getProductReviews error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Authenticated user: create a review for a product.
 *  - Verified-purchase flag is set to true if the user has any non-cancelled
 *    order containing this product (real-time check at submission time).
 *  - One review per (user, product) pair (DB-level unique index).
 */
export const createReview = async (req, res) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ message: "Invalid product id" });
    }
    const numericRating = Number(rating);
    if (!Number.isFinite(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: "Rating must be 1-5" });
    }
    const text = typeof comment === "string" ? comment.trim() : "";
    if (!text) {
      return res.status(400).json({ message: "Comment is required" });
    }

    const product = await Product.findById(productId).select("_id");
    if (!product) return res.status(404).json({ message: "Product not found" });

    // Real-time verified-purchase check: any non-cancelled order from this
    // user containing this product?
    const verifiedPurchase = await Order.exists({
      user: req.user._id,
      "products.product": productId,
      status: { $in: ["pending", "paid"] },
    });

    let review;
    try {
      review = await Review.create({
        product: productId,
        user: req.user._id,
        rating: numericRating,
        comment: text.slice(0, 1000),
        verifiedPurchase: Boolean(verifiedPurchase),
      });
    } catch (err) {
      if (err?.code === 11000) {
        return res
          .status(409)
          .json({ message: "You have already reviewed this product" });
      }
      throw err;
    }

    await refreshProductRating(productId);

    const populated = await review.populate("user", "name");
    res.status(201).json(populated);
  } catch (error) {
    console.error("createReview error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Authenticated user: delete their own review. Admins can delete any review.
 */
export const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: "Review not found" });

    const isOwner = String(review.user) === String(req.user._id);
    const isAdmin = req.user.role === "admin";
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: "Not allowed" });
    }

    await review.deleteOne();
    await refreshProductRating(review.product);
    res.json({ message: "Review deleted" });
  } catch (error) {
    console.error("deleteReview error:", error.message);
    res.status(500).json({ message: error.message });
  }
};
