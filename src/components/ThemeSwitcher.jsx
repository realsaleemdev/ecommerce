import { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { THEMES, useThemeStore } from "../stores/useThemeStore";

const ThemeSwitcher = () => {
  const { theme, setTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const onClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-label="Switch theme"
        onClick={() => setOpen((o) => !o)}
        className="rounded-md p-2 text-ink-dim hover:bg-surface-hover hover:text-ink transition"
      >
        <Palette className="h-5 w-5" />
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-48 rounded-md border border-surface-border bg-surface shadow-xl z-50 overflow-hidden">
          <div className="px-3 py-2 text-xs uppercase tracking-wider text-ink-dim border-b border-surface-border">
            Theme
          </div>
          <ul>
            {THEMES.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  onClick={() => {
                    setTheme(t.id);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-between px-3 py-2 text-sm text-ink hover:bg-surface-hover"
                >
                  <span className="flex items-center gap-2">
                    <span
                      className="h-4 w-4 rounded-full ring-1 ring-white/10"
                      style={{ backgroundColor: t.swatch }}
                    />
                    {t.label}
                  </span>
                  {theme === t.id && <Check className="h-4 w-4 text-brand-500" />}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ThemeSwitcher;
