"use client";
import { useTheme } from "@/context/ThemeContext";
import { motion, useScroll, useTransform } from "framer-motion";

const DEFAULT_WALLPAPERS: Record<string, string> = {
  floki:   "https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg",
  keitasu: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_hero.jpg",
};

export default function ParallaxBackground({ profile }: { profile?: string }) {
  const { theme, wallpaper } = useTheme();
  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 600], [0, -80]);

  const bgUrl = wallpaper || DEFAULT_WALLPAPERS[profile || ""] ||
    "https://cdn.cloudflare.steamstatic.com/steam/apps/374320/library_hero.jpg";

  return (
    <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
      {/* Wallpaper with parallax */}
      <motion.div
        className="absolute inset-0"
        style={{
          backgroundImage: `url(${bgUrl})`,
          backgroundSize: "cover",
          backgroundPosition: "center top",
          y,
          scale: 1.12,
        }}
      />

      {/* Theme-colored gradient overlay */}
      <div className="absolute inset-0" style={{ background: theme.bgOverlay }} />

      {/* Subtle color tint from theme accent */}
      <div className="absolute inset-0" style={{
        background: `radial-gradient(ellipse at 40% 20%, ${theme.accentColor}18 0%, transparent 65%)`,
      }} />

      {/* Floating particles */}
      {[...Array(6)].map((_, i) => (
        <motion.div key={i}
          className="absolute rounded-full"
          style={{
            width: 2, height: 2,
            background: theme.accentColor,
            opacity: 0.6,
            left: `${15 + i * 14}%`,
            top: `${20 + i * 10}%`,
          }}
          animate={{ opacity: [0.2, 0.7, 0.2], y: [0, -18, 0] }}
          transition={{ duration: 4 + i, repeat: Infinity, delay: i * 0.8 }}
        />
      ))}
    </div>
  );
}
