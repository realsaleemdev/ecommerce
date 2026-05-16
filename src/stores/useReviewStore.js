import { create } from "zustand";
import api from "../lib/axios";
import toast from "react-hot-toast";

export const useReviewStore = create((set, get) => ({
  // Map of productId -> reviews[] so multiple product pages can coexist.
  byProduct: {},
  loadingProductId: null,

  fetchReviews: async (productId) => {
    if (!productId) return;
    set({ loadingProductId: productId });
    try {
      const { data } = await api.get(`/reviews/product/${productId}`);
      set((state) => ({
        byProduct: { ...state.byProduct, [productId]: data.reviews },
        loadingProductId: null,
      }));
    } catch (error) {
      set({ loadingProductId: null });
      toast.error(error.response?.data?.message || "Failed to load reviews");
    }
  },

  submitReview: async (productId, { rating, comment }) => {
    try {
      const { data } = await api.post(`/reviews/product/${productId}`, {
        rating,
        comment,
      });
      set((state) => {
        const prev = state.byProduct[productId] || [];
        return {
          byProduct: { ...state.byProduct, [productId]: [data, ...prev] },
        };
      });
      toast.success("Review posted");
      return data;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post review");
      throw error;
    }
  },

  deleteReview: async (reviewId, productId) => {
    try {
      await api.delete(`/reviews/${reviewId}`);
      set((state) => ({
        byProduct: {
          ...state.byProduct,
          [productId]: (state.byProduct[productId] || []).filter(
            (r) => r._id !== reviewId
          ),
        },
      }));
      toast.success("Review removed");
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete review");
    }
  },

  reviewsFor: (productId) => get().byProduct[productId] || [],
}));
