import mongoose from "mongoose";

/**
 * Product review.
 *  - One review per (product, user) pair, enforced via compound unique index.
 *  - `verifiedPurchase` is set to true at creation time only if the user
 *    has at least one paid or pending order containing this product.
 *    The flag is then cached on the document so the badge is fast to
 *    render without a join.
 *  - When a review is created/deleted we recompute the parent product's
 *    averageRating + reviewCount (see review.controller).
 */
const reviewSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    verifiedPurchase: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ product: 1, user: 1 }, { unique: true });
reviewSchema.index({ product: 1, createdAt: -1 });

const Review = mongoose.model("Review", reviewSchema);
export default Review;
