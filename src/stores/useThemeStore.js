import { create } from "zustand";

const STORAGE_KEY = "commerce-theme";
const DEFAULT_THEME = "emerald";

export const THEMES = [
  { id: "emerald", label: "Emerald", swatch: "#10b981" },
  { id: "sapphire", label: "Sapphire", swatch: "#3b82f6" },
  { id: "amethyst", label: "Amethyst", swatch: "#a855f7" },
];

const applyToDom = (theme) => {
  document.documentElement.setAttribute("data-theme", theme);
};

export const useThemeStore = create((set) => ({
  theme: localStorage.getItem(STORAGE_KEY) || DEFAULT_THEME,
  setTheme: (theme) => {
    localStorage.setItem(STORAGE_KEY, theme);
    applyToDom(theme);
    set({ theme });
  },
}));
