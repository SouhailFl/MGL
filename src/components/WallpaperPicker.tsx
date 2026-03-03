"use client";
import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "@/context/ThemeContext";
import toast from "react-hot-toast";

interface WallpaperImage {
  url: string;
  type: string;
  gameTitle: string;
}

export default function WallpaperPicker() {
  const { setWallpaper } = useTheme();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [images, setImages] = useState<WallpaperImage[]>([]);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [mounted, setMounted] = useState(false);

  // Needed for portal SSR safety
  useEffect(() => setMounted(true), []);

  // Escape key closes modal
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") close(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  // Focus input & lock body scroll when open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 80);
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery("");
    setImages([]);
  };

  const search = async (q: string) => {
    if (!q.trim()) return;
    setLoading(true);
    setImages([]);
    try {
      const res = await fetch(`/api/wallpapers?query=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.error) {
        toast.error(`API: ${data.error}`);
      } else {
        setImages(data.images ?? []);
        if (!data.images?.length) toast("No wallpapers found — try another name", { icon: "🖼️" });
      }
    } catch (e: any) {
      toast.error(`Failed: ${e.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setQuery(val);
    if (timer.current) clearTimeout(timer.current);
    if (val.trim().length >= 2) {
      timer.current = setTimeout(() => search(val), 700);
    } else {
      setImages([]);
    }
  };

  const pick = (url: string) => {
    setWallpaper(url);
    close();
    toast.success("Wallpaper updated!");
  };

  const modal = (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          onClick={close}
          style={{
            position: "fixed", inset: 0,
            zIndex: 99999,
            background: "rgba(0,0,0,0.85)",
            backdropFilter: "blur(10px)",
            WebkitBackdropFilter: "blur(10px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1rem",
          }}
        >
          <motion.div
            initial={{ scale: 0.92, opacity: 0, y: 16 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.92, opacity: 0, y: 16 }}
            transition={{ duration: 0.2 }}
            onClick={e => e.stopPropagation()}
            style={{
              position: "relative",
              width: "100%",
              maxWidth: "860px",
              height: "80vh",
              display: "flex",
              flexDirection: "column",
              background: "var(--surface)",
              border: "1px solid var(--border)",
              borderRadius: "1rem",
              overflow: "hidden",
            }}
          >
            {/* ── Header ── */}
            <div style={{
              flexShrink: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "1rem 1.5rem",
              borderBottom: "1px solid var(--border)",
            }}>
              <h2 className="font-display text-2xl" style={{ color: "var(--primary)", margin: 0 }}>
                WALLPAPER PICKER
              </h2>
              <button
                onClick={close}
                style={{
                  width: 34, height: 34, borderRadius: "50%",
                  border: "1px solid var(--border)",
                  background: "rgba(255,255,255,0.06)",
                  color: "var(--muted)",
                  cursor: "pointer",
                  fontSize: "1rem",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                }}
              >✕</button>
            </div>

            {/* ── Search bar ── */}
            <div style={{
              flexShrink: 0,
              padding: "0.75rem 1.5rem",
              borderBottom: "1px solid var(--border)",
            }}>
              <input
                ref={inputRef}
                value={query}
                onChange={handleInput}
                placeholder="Search a game — e.g. Elden Ring, GTA V, Metro Exodus..."
                className="mgl-input"
              />
            </div>

            {/* ── Scrollable grid ── */}
            <div style={{ flex: 1, overflowY: "auto", padding: "1rem" }}>

              {/* Shimmer skeletons while loading */}
              {loading && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "0.75rem" }}>
                  {Array.from({ length: 9 }).map((_, i) => (
                    <div
                      key={i}
                      className="shimmer-bg"
                      style={{ aspectRatio: "16/9", borderRadius: "0.6rem" }}
                    />
                  ))}
                </div>
              )}

              {/* Image grid */}
              {!loading && images.length > 0 && (
                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))", gap: "0.75rem" }}>
                  {images.map((img, i) => (
                    <button
                      key={i}
                      onClick={() => pick(img.url)}
                      style={{
                        position: "relative",
                        aspectRatio: "16/9",
                        borderRadius: "0.6rem",
                        overflow: "hidden",
                        border: "2px solid transparent",
                        cursor: "pointer",
                        padding: 0,
                        background: "var(--surface2)",
                        transition: "border-color 0.18s, transform 0.18s",
                      }}
                      onMouseEnter={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "var(--primary)";
                        (e.currentTarget as HTMLElement).style.transform = "scale(1.03)";
                      }}
                      onMouseLeave={e => {
                        (e.currentTarget as HTMLElement).style.borderColor = "transparent";
                        (e.currentTarget as HTMLElement).style.transform = "scale(1)";
                      }}
                    >
                      <img
                        src={img.url}
                        alt={img.gameTitle}
                        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                        onError={e => {
                          (e.currentTarget.closest("button") as HTMLElement).style.display = "none";
                        }}
                      />
                      {img.gameTitle && (
                        <div style={{
                          position: "absolute", bottom: 0, left: 0, right: 0,
                          padding: "0.25rem 0.5rem",
                          fontSize: "0.6rem", fontWeight: 700, color: "#fff",
                          background: "linear-gradient(to top, rgba(0,0,0,0.75), transparent)",
                        }}>
                          {img.gameTitle}
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {/* No results */}
              {!loading && images.length === 0 && query.trim().length >= 2 && (
                <div style={{ textAlign: "center", paddingTop: "5rem", color: "var(--muted)" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🖼️</div>
                  <p className="font-mono" style={{ fontSize: "0.85rem" }}>No results — try a different game name</p>
                </div>
              )}

              {/* Empty state */}
              {!loading && query.trim().length < 2 && (
                <div style={{ textAlign: "center", paddingTop: "5rem", color: "var(--muted)" }}>
                  <div style={{ fontSize: "3rem", marginBottom: "0.75rem" }}>🎮</div>
                  <p className="font-mono" style={{ fontSize: "0.85rem" }}>Type a game name to search wallpapers</p>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );

  return (
    <>
      {/* Trigger button */}
      <button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all"
        style={{
          border: "1.5px solid var(--border)",
          color: "var(--text)",
          background: "rgba(0,0,0,0.3)",
          backdropFilter: "blur(8px)",
        }}
      >
        <span>🖼️</span>
        <span className="hidden sm:inline">Wallpaper</span>
      </button>

      {/* Modal rendered at document.body via portal — escapes navbar stacking context */}
      {mounted && createPortal(modal, document.body)}
    </>
  );
}
