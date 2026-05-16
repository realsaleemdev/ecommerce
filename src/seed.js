import dotenv from "dotenv";
import mongoose from "mongoose";
import Product from "./models/product.model.js";
import User from "./models/user.model.js";
import { connectDB } from "./lib/db.js";

dotenv.config();

const SAMPLE_PRODUCTS = [
  // ----- Shoes (from spec) -----
  {
    name: "New Balance",
    description: "Cool New Balance shoes",
    price: 99,
    category: "shoes",
    image:
      "https://images.unsplash.com/photo-1539185441755-769473a23570?q=80&w=800",
    isFeatured: true,
  },
  {
    name: "Adidas Shoes",
    description: "Cool Adidas shoes",
    price: 79,
    category: "shoes",
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?q=80&w=800",
    isFeatured: false,
  },
  {
    name: "Adidas Stan Smith",
    description: "Cool Stan Smith shoes",
    price: 99,
    category: "shoes",
    image:
      "https://images.unsplash.com/photo-1600185365483-26d7a4cc7519?q=80&w=800",
    isFeatured: true,
  },
  {
    name: "Jordan Nike",
    description: "Cool nike shoes",
    price: 119.99,
    category: "shoes",
    image:
      "https://images.unsplash.com/photo-1556906781-9a412961c28c?q=80&w=800",
    isFeatured: true,
  },
  // ----- Bags -----
  {
    name: "Leather Backpack",
    description: "Genuine leather everyday backpack",
    price: 149,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?q=80&w=800",
  },
  {
    name: "Canvas Tote",
    description: "Eco friendly canvas tote",
    price: 39,
    category: "bags",
    image:
      "https://images.unsplash.com/photo-1591561954557-26941169b49e?q=80&w=800",
  },
  // ----- Jackets -----
  {
    name: "Bomber Jacket",
    description: "Lightweight bomber jacket",
    price: 129,
    category: "jackets",
    image:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?q=80&w=800",
    isFeatured: true,
  },
  {
    name: "Denim Jacket",
    description: "Classic denim jacket",
    price: 89,
    category: "jackets",
    image:
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?q=80&w=800",
  },
  // ----- Glasses -----
  {
    name: "Aviator Sunglasses",
    description: "Polarized aviator glasses",
    price: 59,
    category: "glasses",
    image:
      "https://images.unsplash.com/photo-1577803645773-f96470509666?q=80&w=800",
  },
  {
    name: "Round Frame Glasses",
    description: "Stylish round frame glasses",
    price: 49,
    category: "glasses",
    image:
      "https://images.unsplash.com/photo-1508296695146-257a814070b4?q=80&w=800",
  },
  // ----- T-Shirts -----
  {
    name: "Classic White Tee",
    description: "100% cotton t-shirt",
    price: 19,
    category: "t-shirts",
    image:
      "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?q=80&w=800",
  },
  {
    name: "Graphic Tee",
    description: "Cool graphic tee",
    price: 29,
    category: "t-shirts",
    image:
      "https://images.unsplash.com/photo-1503341504253-dff4815485f1?q=80&w=800",
    isFeatured: true,
  },
];

const seed = async () => {
  try {
    await connectDB();

    await Product.deleteMany({});
    await Product.insertMany(SAMPLE_PRODUCTS);
    console.log(`Inserted ${SAMPLE_PRODUCTS.length} products`);

    // Make sure an admin exists with the user's preferred credentials.
    // Password is hashed by the User model's pre-save hook.
    const adminEmail = "realdeveloper06@gmail.com";
    const adminPassword = "S@!eem1582006";
    let admin = await User.findOne({ email: adminEmail });
    if (!admin) {
      admin = await User.create({
        name: "Admin",
        email: adminEmail,
        password: adminPassword,
        role: "admin",
      });
      console.log(`Admin created: ${adminEmail} / ${adminPassword}`);
    } else {
      // Force-promote to admin and reset the password to what the user expects
      // even if the account already existed with different details.
      admin.role = "admin";
      admin.name = admin.name || "Admin";
      admin.password = adminPassword; // pre-save hook will re-hash
      await admin.save();
      console.log(
        `Admin updated: ${adminEmail} (role=admin, password reset)`
      );
    }

    // Demo user
    const userEmail = "user@commerce.test";
    let user = await User.findOne({ email: userEmail });
    if (!user) {
      await User.create({
        name: "Demo User",
        email: userEmail,
        password: "user1234",
        role: "customer",
      });
      console.log(`Customer created: ${userEmail} / user1234`);
    }

    console.log("Seed complete.");
  } catch (err) {
    console.error("Seed failed:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
};

seed();
