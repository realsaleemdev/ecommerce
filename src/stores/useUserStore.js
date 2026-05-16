import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import api from "../lib/axios";
import toast from "react-hot-toast";

/**
 * useUserStore
 *
 * Auth persistence strategy:
 *  - Access/refresh tokens live in httpOnly cookies set by the backend
 *    (15 min / 30 day TTL). These survive page reload AND window close.
 *  - The `user` object is cached in localStorage via Zustand `persist` so the
 *    UI shows a logged-in shell instantly on first paint (no "logged-out
 *    flash" while `checkAuth` is in flight).
 *  - `checkAuth` re-validates with the backend in the background:
 *      • On 401 (truly unauthenticated, e.g. refresh token expired/revoked)
 *        → clear cached user.
 *      • On any other error (network down, server 5xx, etc.) → KEEP cached
 *        user. The user is still logged in as far as we know; we just
 *        couldn't reach the API right now.
 */
export const useUserStore = create(
  persist(
    (set, get) => ({
      user: null,
      loading: false,
      // start as true so App.jsx renders the loading shell only on the very
      // first session (before any persisted state exists)
      checkingAuth: true,

      signup: async ({ name, email, password, confirmPassword }) => {
        if (password !== confirmPassword) {
          return toast.error("Passwords do not match");
        }
        set({ loading: true });
        try {
          const { data } = await api.post("/auth/signup", {
            name,
            email,
            password,
          });
          set({ user: data, loading: false });
        } catch (error) {
          set({ loading: false });
          toast.error(error.response?.data?.message || "Signup failed");
        }
      },

      login: async (email, password) => {
        set({ loading: true });
        try {
          const { data } = await api.post("/auth/login", { email, password });
          set({ user: data, loading: false });
        } catch (error) {
          set({ loading: false });
          toast.error(error.response?.data?.message || "Login failed");
        }
      },

      logout: async () => {
        try {
          await api.post("/auth/logout");
        } catch (error) {
          // Don't block local logout if the network call fails.
          // eslint-disable-next-line no-console
          console.warn("logout API failed; clearing local state anyway");
        }
        set({ user: null });
      },

      checkAuth: async () => {
        set({ checkingAuth: true });
        try {
          const { data } = await api.get("/auth/profile");
          set({ user: data, checkingAuth: false });
        } catch (error) {
          const status = error?.response?.status;
          // Only clear the cached user on real auth failures.
          // For network / 5xx errors we keep the cached user so the UI
          // doesn't flicker to "logged out" when the API is briefly down.
          if (status === 401 || status === 403) {
            set({ user: null, checkingAuth: false });
          } else {
            set({ checkingAuth: false });
          }
        }
      },
    }),
    {
      name: "commerce-user",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ user: state.user }),
      // Once hydration from localStorage finishes, we're no longer "checking"
      // for the very first paint — the background checkAuth in App.jsx
      // will still re-verify, but the UI can already render the user shell.
      onRehydrateStorage: () => (state) => {
        if (state?.user) {
          // we have a cached user; let App.jsx revalidate but don't show
          // the full-screen loader
          state.checkingAuth = false;
        }
      },
    }
  )
);
