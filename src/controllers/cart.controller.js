import Product from "../models/product.model.js";

export const getCartProducts = async (req, res) => {
  try {
    const ids = req.user.cartItems.map((i) => i.product);
    const products = await Product.find({ _id: { $in: ids } });
    const enriched = products.map((p) => {
      const item = req.user.cartItems.find(
        (i) => i.product.toString() === p._id.toString(),
      );
      return { ...p.toJSON(), quantity: item ? item.quantity : 1 };
    });
    res.json(enriched);
  } catch (error) {
    console.error("getCartProducts error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const addToCart = async (req, res) => {
  try {
    const { productId } = req.body;
    if (!productId)
      return res.status(400).json({ message: "productId required" });
    const user = req.user;
    const existing = user.cartItems.find(
      (i) => i.product.toString() === productId.toString(),
    );
    if (existing) {
      existing.quantity += 1;
    } else {
      user.cartItems.push({ product: productId, quantity: 1 });
    }
    await user.save();

    // Return enriched cart data
    const ids = user.cartItems.map((i) => i.product);
    const products = await Product.find({ _id: { $in: ids } });
    const enriched = products.map((p) => {
      const item = user.cartItems.find(
        (i) => i.product.toString() === p._id.toString(),
      );
      return { ...p.toJSON(), quantity: item ? item.quantity : 1 };
    });
    res.json(enriched);
  } catch (error) {
    console.error("addToCart error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const removeAllFromCart = async (req, res) => {
  try {
    const { productId } = req.body;
    const user = req.user;
    if (!productId) {
      user.cartItems = [];
    } else {
      user.cartItems = user.cartItems.filter(
        (i) => i.product.toString() !== productId.toString(),
      );
    }
    await user.save();

    // Return enriched cart data
    const ids = user.cartItems.map((i) => i.product);
    if (ids.length === 0) {
      return res.json([]);
    }
    const products = await Product.find({ _id: { $in: ids } });
    const enriched = products.map((p) => {
      const item = user.cartItems.find(
        (i) => i.product.toString() === p._id.toString(),
      );
      return { ...p.toJSON(), quantity: item ? item.quantity : 1 };
    });
    res.json(enriched);
  } catch (error) {
    console.error("removeAllFromCart error:", error.message);
    res.status(500).json({ message: error.message });
  }
};

export const updateQuantity = async (req, res) => {
  try {
    const { id: productId } = req.params;
    const { quantity } = req.body;
    const user = req.user;
    const existing = user.cartItems.find(
      (i) => i.product.toString() === productId.toString(),
    );
    if (!existing) return res.status(404).json({ message: "Item not in cart" });
    if (quantity === 0) {
      user.cartItems = user.cartItems.filter(
        (i) => i.product.toString() !== productId.toString(),
      );
    } else {
      existing.quantity = quantity;
    }
    await user.save();

    // Return enriched cart data like getCartProducts does
    const ids = user.cartItems.map((i) => i.product);
    const products = await Product.find({ _id: { $in: ids } });
    const enriched = products.map((p) => {
      const item = user.cartItems.find(
        (i) => i.product.toString() === p._id.toString(),
      );
      return { ...p.toJSON(), quantity: item ? item.quantity : 1 };
    });
    res.json(enriched);
  } catch (error) {
    console.error("updateQuantity error:", error.message);
    res.status(500).json({ message: error.message });
  }
};
