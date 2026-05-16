import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true, min: 0 },
    // Primary cover image
    image: { type: String, default: "" },
    // Optional additional gallery images shown on the product detail page.
    gallery: { type: [String], default: [] },
    // Optional product video URL (YouTube/Vimeo embed URL or direct mp4).
    video: { type: String, default: "" },
    category: { type: String, required: true, lowercase: true, trim: true },
    isFeatured: { type: Boolean, default: false },
    // Inventory: 0 = out of stock, 1 = single piece (last one), >1 = available.
    stock: { type: Number, default: 1, min: 0 },
    // Cached aggregate so we don't recompute on every product list render.
    averageRating: { type: Number, default: 0, min: 0, max: 5 },
    reviewCount: { type: Number, default: 0, min: 0 },
    // Sale countdown timer duration in hours (0 = disabled).
    // Frontend renders a repeating countdown of this length.
    saleTimer: { type: Number, default: 0, min: 0 },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ isFeatured: 1 });

const Product = mongoose.model("Product", productSchema);
export default Product;
