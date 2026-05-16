import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : "/api";

const api = axios.create({
  baseURL,
  withCredentials: true,
});

// On 401 (access token expired), try one silent refresh, then retry the original request.
let refreshPromise = null;

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const skipRetryFor = [
      "/auth/login",
      "/auth/signup",
      "/auth/logout",
      "/auth/refresh-token",
    ];
    const shouldSkip = skipRetryFor.some((p) => original.url?.includes(p));
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !shouldSkip
    ) {
      original._retry = true;
      try {
        if (!refreshPromise) {
          refreshPromise = api.post("/auth/refresh-token").finally(() => {
            refreshPromise = null;
          });
        }
        await refreshPromise;
        return api(original);
      } catch (err) {
        return Promise.reject(err);
      }
    }
    return Promise.reject(error);
  }
);

export default api;
