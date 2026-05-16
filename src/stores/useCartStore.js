import { create } from "zustand";
import api from "../lib/axios";
import toast from "react-hot-toast";

export const useCartStore = create((set, get) => ({
  cart: [],
  coupon: null, // user's available coupon (auto-fetched)
  total: 0,
  subtotal: 0,
  isCouponApplied: false,

  getCartItems: async () => {
    try {
      const { data } = await api.get("/cart");
      set({ cart: data });
      get().calculateTotals();
    } catch (error) {
      set({ cart: [] });
    }
  },

  getMyCoupon: async () => {
    try {
      const { data } = await api.get("/coupons");
      set({ coupon: data });
    } catch (error) {
      console.error("getMyCoupon error:", error.message);
    }
  },

  applyCoupon: async (code) => {
    try {
      const { data } = await api.post("/coupons/validate", { code });
      set({
        coupon: {
          code: data.code,
          discountPercentage: data.discountPercentage,
          isActive: true,
        },
        isCouponApplied: true,
      });
      get().calculateTotals();
      toast.success("Coupon applied");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to apply coupon");
    }
  },

  removeCoupon: () => {
    set({ isCouponApplied: false });
    get().calculateTotals();
    toast.success("Coupon removed");
  },

  addToCart: async (product) => {
    try {
      await api.post("/cart", { productId: product._id });
      toast.success("Added to cart");
      set((state) => {
        const existing = state.cart.find((p) => p._id === product._id);
        const newCart = existing
          ? state.cart.map((p) =>
              p._id === product._id ? { ...p, quantity: p.quantity + 1 } : p
            )
          : [...state.cart, { ...product, quantity: 1 }];
        return { cart: newCart };
      });
      get().calculateTotals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to add");
    }
  },

  removeFromCart: async (productId) => {
    try {
      await api.delete("/cart", { data: { productId } });
      set((state) => ({
        cart: state.cart.filter((p) => p._id !== productId),
      }));
      get().calculateTotals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to remove");
    }
  },

  updateQuantity: async (productId, quantity) => {
    if (quantity === 0) return get().removeFromCart(productId);
    try {
      await api.put(`/cart/${productId}`, { quantity });
      set((state) => ({
        cart: state.cart.map((p) =>
          p._id === productId ? { ...p, quantity } : p
        ),
      }));
      get().calculateTotals();
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update qty");
    }
  },

  clearCart: () => set({ cart: [], coupon: null, total: 0, subtotal: 0, isCouponApplied: false }),

  calculateTotals: () => {
    const { cart, coupon, isCouponApplied } = get();
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
    let total = subtotal;
    if (coupon && isCouponApplied) {
      total = subtotal - subtotal * (coupon.discountPercentage / 100);
    }
    set({ subtotal, total });
  },
}));
