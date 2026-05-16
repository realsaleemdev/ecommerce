import { create } from "zustand";
import api from "../lib/axios";
import toast from "react-hot-toast";

export const useProductStore = create((set) => ({
  products: [],
  loading: false,

  setProducts: (products) => set({ products }),

  createProduct: async (productData) => {
    set({ loading: true });
    try {
      const { data } = await api.post("/products", productData);
      set((state) => ({
        products: [data, ...state.products],
        loading: false,
      }));
      toast.success("Product created");
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to create product");
    }
  },

  fetchAllProducts: async () => {
    set({ loading: true });
    try {
      const { data } = await api.get("/products");
      set({ products: data.products, loading: false });
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch products");
    }
  },

  fetchProductsByCategory: async (category) => {
    set({ loading: true });
    try {
      const { data } = await api.get(`/products/category/${category}`);
      set({ products: data.products, loading: false });
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch products");
    }
  },

  deleteProduct: async (productId) => {
    try {
      await api.delete(`/products/${productId}`);
      set((state) => ({
        products: state.products.filter((p) => p._id !== productId),
      }));
      toast.success("Product deleted");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete product");
    }
  },

  toggleFeaturedProduct: async (productId) => {
    try {
      const { data } = await api.patch(`/products/${productId}`);
      set((state) => ({
        products: state.products.map((p) =>
          p._id === productId ? { ...p, isFeatured: data.isFeatured } : p
        ),
      }));
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to toggle");
    }
  },

  /**
   * Admin: update an existing product. `updates` may include any subset of
   * { name, description, price, image, gallery, video, category, stock }.
   * Image/gallery values can be data URLs (newly uploaded) or http URLs.
   */
  updateProduct: async (productId, updates) => {
    try {
      const { data } = await api.put(`/products/${productId}`, updates);
      set((state) => ({
        products: state.products.map((p) => (p._id === productId ? data : p)),
      }));
      toast.success("Product updated");
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update product");
      throw error;
    }
  },
}));
