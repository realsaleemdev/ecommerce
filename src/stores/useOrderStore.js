import { create } from "zustand";
import api from "../lib/axios";
import toast from "react-hot-toast";

export const useOrderStore = create((set) => ({
  orders: [],
  summary: { total: 0, pending: 0, paid: 0, cancelled: 0 },
  loading: false,

  fetchAllOrders: async (status) => {
    set({ loading: true });
    try {
      const url = status ? `/orders?status=${status}` : "/orders";
      const { data } = await api.get(url);
      set({ orders: data.orders, summary: data.summary, loading: false });
    } catch (error) {
      set({ loading: false });
      toast.error(error.response?.data?.message || "Failed to fetch orders");
    }
  },

  updateOrderStatus: async (orderId, status) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/status`, { status });
      set((state) => {
        const old = state.orders.find((o) => o._id === orderId);
        const newSummary = { ...state.summary };
        if (old && old.status !== data.status) {
          if (newSummary[old.status] > 0) newSummary[old.status]--;
          newSummary[data.status]++;
        }
        return {
          orders: state.orders.map((o) => (o._id === orderId ? data : o)),
          summary: newSummary,
        };
      });
      toast.success(`Order marked as ${status}`);
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to update");
    }
  },
}));
