"use client";
import { createContext, useContext, useState, useEffect, useCallback } from "react";

export type ThemeId = "cyberpunk" | "midnight" | "retro";

export interface ThemeConfig {
  id: ThemeId;
  label: string;
  accentColor: string;
  logo: string; // path under /logos/
  bgOverlay: string;
}

export const THEMES: ThemeConfig[] = [
  {
    id: "cyberpunk",
    label: "Cyberpunk",
    accentColor: "#00ffe1",
    logo: "/logos/mgl-cyan.png",
    bgOverlay: "linear-gradient(160deg,rgba(5,10,24,0.88),rgba(5,10,24,0.65),rgba(5,10,24,0.9))",
  },
  {
    id: "midnight",
    label: "Midnight",
    accentColor: "#9b5de5",
    logo: "/logos/mgl-purple.png",
    bgOverlay: "linear-gradient(160deg,rgba(9,9,9,0.88),rgba(9,9,9,0.65),rgba(9,9,9,0.9))",
  },
  {
    id: "retro",
    label: "Retro Gold",
    accentColor: "#f5c518",
    logo: "/logos/mgl-gold.png",
    bgOverlay: "linear-gradient(160deg,rgba(14,13,26,0.88),rgba(14,13,26,0.65),rgba(14,13,26,0.9))",
  },
];

const CSS_VARS: Record<ThemeId, Record<string, string>> = {
  cyberpunk: {
    "--bg": "#050a18", "--surface": "#0d1a2e", "--surface2": "#0f2040",
    "--primary": "#00ffe1", "--secondary": "#ff006e", "--accent": "#7b2fff",
    "--text": "#e2f0ff", "--muted": "#4a5568",
    "--border": "rgba(0,255,225,0.25)", "--card-bg": "rgba(13,26,46,0.82)",
    "--glow": "rgba(0,255,225,0.35)", "--nav-bg": "rgba(5,10,24,0.55)",
  },
  midnight: {
    "--bg": "#090909", "--surface": "#141414", "--surface2": "#1e1e2e",
    "--primary": "#9b5de5", "--secondary": "#ff6584", "--accent": "#43e97b",
    "--text": "#f0f0f0", "--muted": "#555555",
    "--border": "rgba(155,93,229,0.25)", "--card-bg": "rgba(20,20,20,0.82)",
    "--glow": "rgba(155,93,229,0.35)", "--nav-bg": "rgba(9,9,9,0.55)",
  },
  retro: {
    "--bg": "#0e0d1a", "--surface": "#1a1929", "--surface2": "#221f35",
    "--primary": "#f5c518", "--secondary": "#e85d04", "--accent": "#9b5de5",
    "--text": "#f0ede8", "--muted": "#7a7590",
    "--border": "rgba(245,197,24,0.25)", "--card-bg": "rgba(18,17,30,0.85)",
    "--glow": "rgba(245,197,24,0.35)", "--nav-bg": "rgba(14,13,26,0.55)",
  },
};

function applyTheme(id: ThemeId) {
  const vars = CSS_VARS[id];
  const root = document.documentElement;
  root.setAttribute("data-theme", id);
  Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
}

interface ThemeCtx {
  theme: ThemeConfig;
  setThemeById: (id: ThemeId) => void;
  wallpaper: string;
  setWallpaper: (url: string) => void;
}

const ThemeContext = createContext<ThemeCtx | null>(null);

export function ThemeProvider({ profile, children }: { profile: string; children: React.ReactNode }) {
  const storageKey = `mgl_theme_${profile}`;
  const wallpaperKey = `mgl_wallpaper_${profile}`;

  const [themeId, setThemeId] = useState<ThemeId>("retro");
  const [wallpaper, setWallpaperState] = useState<string>("");

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(storageKey) as ThemeId | null;
    const savedWp = localStorage.getItem(wallpaperKey) || "";
    const id: ThemeId = (saved && ["cyberpunk","midnight","retro"].includes(saved)) ? saved : "retro";
    setThemeId(id);
    applyTheme(id);
    if (savedWp) setWallpaperState(savedWp);
  }, [profile]);

  const setThemeById = useCallback((id: ThemeId) => {
    setThemeId(id);
    applyTheme(id);
    localStorage.setItem(storageKey, id);
  }, [storageKey]);

  const setWallpaper = useCallback((url: string) => {
    setWallpaperState(url);
    localStorage.setItem(wallpaperKey, url);
  }, [wallpaperKey]);

  const theme = THEMES.find(t => t.id === themeId) || THEMES[2];

  return (
    <ThemeContext.Provider value={{ theme, setThemeById, wallpaper, setWallpaper }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be inside ThemeProvider");
  return ctx;
}
