import { useEffect, useState } from "react";
import { FaMoon, FaSun } from "react-icons/fa";

const STORAGE_KEY = "campuslost-theme";
type Theme = "light" | "dark";

const apply = (theme: Theme) => {
  const root = document.documentElement;
  root.classList.toggle("dark", theme === "dark");
  root.style.colorScheme = theme;
};

const systemTheme = (): Theme =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";

const storedTheme = (): Theme | null => {
  const value = localStorage.getItem(STORAGE_KEY);
  return value === "dark" || value === "light" ? value : null;
};

// Called once before React mounts so the first paint is already correct.
export const initTheme = () => {
  apply(storedTheme() ?? systemTheme());
};

const ThemeToggle = () => {
  const [theme, setTheme] = useState<Theme>(
    () => storedTheme() ?? systemTheme()
  );

  useEffect(() => {
    apply(theme);
  }, [theme]);

  // Follow the OS only while the user has not chosen a side.
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = (e: MediaQueryListEvent) => {
      if (!storedTheme()) setTheme(e.matches ? "dark" : "light");
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const toggle = () => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    setTheme(next);
    localStorage.setItem(STORAGE_KEY, next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      title={`Switch to ${theme === "dark" ? "light" : "dark"} mode`}
      className="grid h-10 w-10 place-items-center rounded-lg border border-line-strong text-ink-dim transition hover:border-accent/60 hover:text-ink"
    >
      {theme === "dark" ? (
        <FaSun className="text-sm" />
      ) : (
        <FaMoon className="text-sm" />
      )}
    </button>
  );
};

export default ThemeToggle;
