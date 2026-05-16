import Product from "../models/product.model.js";
import { redis } from "../lib/redis.js";
import { uploadImage } from "../lib/cloudinary.js";

const FEATURED_CACHE_KEY = "featured_products";

/**
 * Helper: if `value` looks like a data URL (data:image/...), upload it to
 * Cloudinary (or return the data URL unchanged when Cloudinary isn't
 * configured). If `value` is already an http(s) URL, leave it as-is so
 * admins can paste an existing image link.
 */
async function normalizeImage(value, folder) {
  if (!value) return "";
  if (typeof value !== "string") return "";
  if (value.startsWith("http://") || value.startsWith("https://")) return value;
  return await uploadImage(value, folder);
}

export const getAllProducts = async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json({ products });
  } catch (error) {
    console.error("getAllProducts error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getFeaturedProducts = async (req, res) => {
  // Try Redis cache first, but fall through to DB if Redis is unreachable
  // (Upstash REST is occasionally flaky / blocked by antivirus TLS inspection).
  let cached = null;
  try {
    cached = await redis.get(FEATURED_CACHE_KEY);
  } catch (cacheErr) {
    console.warn("featured cache GET failed, falling back to DB:", cacheErr.message);
  }
  if (cached) {
    // @upstash/redis auto-deserializes JSON values
    return res.json(cached);
  }
  try {
    const featured = await Product.find({ isFeatured: true }).lean();
    // Best-effort cache write; never fail the request if this errors.
    try {
      await redis.set(FEATURED_CACHE_KEY, featured, { ex: 60 * 60 }); // 1h
    } catch (cacheErr) {
      console.warn("featured cache SET failed:", cacheErr.message);
    }
    res.json(featured);
  } catch (error) {
    console.error("getFeaturedProducts error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getProductsByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const products = await Product.find({ category: category.toLowerCase() });
    res.json({ products });
  } catch (error) {
    console.error("getProductsByCategory error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const getRecommendedProducts = async (_req, res) => {
  try {
    const products = await Product.aggregate([
      { $sample: { size: 4 } },
      {
        $project: {
          _id: 1,
          name: 1,
          description: 1,
          image: 1,
          price: 1,
        },
      },
    ]);
    res.json(products);
  } catch (error) {
    console.error("getRecommendedProducts error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const createProduct = async (req, res) => {
  try {
    const {
      name,
      description,
      price,
      image,
      gallery,
      video,
      category,
      stock,
      saleTimer,
    } = req.body;
    if (!name || !price || !category) {
      return res.status(400).json({ message: "Name, price, category required" });
    }
    const finalImage = await normalizeImage(image, "products");
    const finalGallery = Array.isArray(gallery)
      ? (
          await Promise.all(
            gallery
              .filter((g) => typeof g === "string" && g.trim())
              .map((g) => normalizeImage(g, "products/gallery"))
          )
        ).filter(Boolean)
      : [];
    const product = await Product.create({
      name,
      description,
      price,
      image: finalImage,
      gallery: finalGallery,
      video: typeof video === "string" ? video.trim() : "",
      category: String(category).toLowerCase(),
      stock: Math.max(0, Number.isFinite(Number(stock)) ? Number(stock) : 1),
      saleTimer: Math.max(0, Number.isFinite(Number(saleTimer)) ? Number(saleTimer) : 0),
    });
    res.status(201).json(product);
  } catch (error) {
    console.error("createProduct error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin: update an existing product. Accepts any subset of fields.
 * Image / gallery items can be either raw data URLs (will be uploaded)
 * or existing http URLs (kept as-is).
 */
export const updateProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });

    const {
      name,
      description,
      price,
      image,
      gallery,
      video,
      category,
      stock,
      isFeatured,
      saleTimer,
    } = req.body;

    if (typeof name === "string" && name.trim()) product.name = name.trim();
    if (typeof description === "string") product.description = description;
    if (price !== undefined && Number.isFinite(Number(price))) {
      product.price = Math.max(0, Number(price));
    }
    if (typeof category === "string" && category.trim()) {
      product.category = category.trim().toLowerCase();
    }
    if (stock !== undefined && Number.isFinite(Number(stock))) {
      product.stock = Math.max(0, Number(stock));
    }
    if (typeof video === "string") product.video = video.trim();
    if (typeof isFeatured === "boolean") product.isFeatured = isFeatured;
    if (saleTimer !== undefined && Number.isFinite(Number(saleTimer))) {
      product.saleTimer = Math.max(0, Number(saleTimer));
    }

    if (typeof image === "string" && image) {
      product.image = await normalizeImage(image, "products");
    }
    if (Array.isArray(gallery)) {
      const normalized = await Promise.all(
        gallery
          .filter((g) => typeof g === "string" && g.trim())
          .map((g) => normalizeImage(g, "products/gallery"))
      );
      product.gallery = normalized.filter(Boolean);
    }

    const updated = await product.save();
    if (updated.isFeatured) {
      // featured cache may now be stale
      await refreshFeaturedCache();
    }
    res.json(updated);
  } catch (error) {
    console.error("updateProduct error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

/**
 * Public: fetch a single product by id, used by the product detail page.
 */
export const getProductById = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
  } catch (error) {
    console.error("getProductById error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    await Product.findByIdAndDelete(req.params.id);
    if (product.isFeatured) await refreshFeaturedCache();
    res.json({ message: "Product deleted" });
  } catch (error) {
    console.error("deleteProduct error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const toggleFeaturedProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    product.isFeatured = !product.isFeatured;
    const updated = await product.save();
    await refreshFeaturedCache();
    res.json(updated);
  } catch (error) {
    console.error("toggleFeaturedProduct error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

async function refreshFeaturedCache() {
  try {
    const featured = await Product.find({ isFeatured: true }).lean();
    await redis.set(FEATURED_CACHE_KEY, featured, { ex: 60 * 60 });
  } catch (error) {
    console.error("refreshFeaturedCache error:", error.message);
  }
}
