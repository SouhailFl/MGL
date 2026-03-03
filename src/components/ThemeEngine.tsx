"use client";
import Image from "next/image";
import { useTheme, THEMES, ThemeId } from "@/context/ThemeContext";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function ThemeEngine() {
  const { theme, setThemeById } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(o => !o)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all"
        style={{
          border: `1.5px solid var(--primary)`,
          color: "var(--primary)",
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(8px)",
        }}
      >
        <span style={{ fontSize: 14 }}>🎨</span>
        <span className="hidden sm:inline">{theme.label}</span>
        <span style={{ opacity: 0.6 }}>▾</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            className="absolute right-0 top-11 rounded-2xl overflow-hidden z-50 min-w-[180px]"
            style={{
              background: "rgba(10,10,20,0.96)",
              border: "1px solid var(--border)",
              backdropFilter: "blur(20px)",
            }}
          >
            <div className="px-4 py-2.5 text-xs font-bold tracking-widest uppercase border-b"
              style={{ color: "var(--muted)", borderColor: "var(--border)" }}>
              Theme
            </div>
            {THEMES.map(t => (
              <button key={t.id}
                onClick={() => { setThemeById(t.id as ThemeId); setOpen(false); }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold hover:bg-white/5 transition-colors"
                style={{ color: t.id === theme.id ? "var(--primary)" : "var(--text)" }}
              >
                <span className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ background: t.accentColor, boxShadow: `0 0 8px ${t.accentColor}` }} />
                {t.label}
                {t.id === theme.id && <span className="ml-auto" style={{ color: "var(--primary)" }}>✓</span>}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
