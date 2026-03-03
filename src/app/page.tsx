"use client";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";

// ── Rotation config ──────────────────────────────────────────────────────────
const SLIDES = [
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/1245620/library_hero.jpg",
    logo: "/logos/mgl-gold.png",
    accentColor: "#f5c518",
    overlay: "linear-gradient(135deg,rgba(14,10,0,0.90) 0%,rgba(14,10,0,0.72) 50%,rgba(14,10,0,0.94) 100%)",
    gameName: "Elden Ring",
  },
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/1091500/library_hero.jpg",
    logo: "/logos/mgl-purple.png",
    accentColor: "#9b5de5",
    overlay: "linear-gradient(135deg,rgba(6,4,18,0.90) 0%,rgba(6,4,18,0.72) 50%,rgba(6,4,18,0.94) 100%)",
    gameName: "Cyberpunk 2077",
  },
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/412020/library_hero.jpg",
    logo: "/logos/mgl-cyan.png",
    accentColor: "#00ffe1",
    overlay: "linear-gradient(135deg,rgba(0,12,12,0.90) 0%,rgba(0,12,12,0.72) 50%,rgba(0,12,12,0.94) 100%)",
    gameName: "Dark Souls III",
  },
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/750920/library_hero.jpg",
    logo: "/logos/mgl-red.png",
    accentColor: "#ff4040",
    overlay: "linear-gradient(135deg,rgba(18,4,4,0.90) 0%,rgba(18,4,4,0.72) 50%,rgba(18,4,4,0.94) 100%)",
    gameName: "Shadow of the Tomb Raider",
  },
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/367500/library_hero.jpg",
    logo: "/logos/mgl-blue.png",
    accentColor: "#4488ff",
    overlay: "linear-gradient(135deg,rgba(4,8,20,0.90) 0%,rgba(4,8,20,0.72) 50%,rgba(4,8,20,0.94) 100%)",
    gameName: "Fallout 4",
  },
  {
    wallpaper: "https://cdn.cloudflare.steamstatic.com/steam/apps/582010/library_hero.jpg",
    logo: "/logos/mgl-orange.png",
    accentColor: "#ff7700",
    overlay: "linear-gradient(135deg,rgba(18,8,0,0.90) 0%,rgba(18,8,0,0.72) 50%,rgba(18,8,0,0.94) 100%)",
    gameName: "Monster Hunter: World",
  },
];

const PROFILES = [
  { id: "floki",   displayName: "FLOKI" },
  { id: "keitasu", displayName: "KEITASU" },
];

export default function HomePage() {
  const router = useRouter();
  const [slideIndex, setSlideIndex] = useState(0);
  const [prevIndex, setPrevIndex] = useState<number | null>(null);
  const [transitioning, setTransitioning] = useState(false);

  const slide = SLIDES[slideIndex];

  useEffect(() => {
    const interval = setInterval(() => {
      setTransitioning(true);
      setTimeout(() => {
        setPrevIndex(slideIndex);
        setSlideIndex(i => (i + 1) % SLIDES.length);
        setTransitioning(false);
      }, 600);
    }, 5000);
    return () => clearInterval(interval);
  }, [slideIndex]);

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">

      {/* ── Animated background wallpaper ── */}
      <AnimatePresence mode="sync">
        <motion.div
          key={slideIndex}
          className="fixed inset-0 z-0"
          initial={{ opacity: 0, scale: 1.06 }}
          animate={{ opacity: 1, scale: 1.0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2, ease: "easeInOut" }}
          style={{
            backgroundImage: `url(${slide.wallpaper})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
      </AnimatePresence>

      {/* Overlay */}
      <motion.div
        key={`overlay-${slideIndex}`}
        className="fixed inset-0 z-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1.0 }}
        style={{ background: slide.overlay }}
      />

      {/* Game name badge bottom-left */}
      <motion.div
        key={`badge-${slideIndex}`}
        className="fixed bottom-6 left-6 z-10 font-mono text-xs tracking-widest px-3 py-1.5 rounded-full"
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 0.7, x: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        style={{ background: "rgba(0,0,0,0.5)", color: slide.accentColor, border: `1px solid ${slide.accentColor}44` }}
      >
        NOW SHOWING: {slide.gameName.toUpperCase()}
      </motion.div>

      {/* Slide dots */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-10 flex gap-2">
        {SLIDES.map((_, i) => (
          <button key={i} onClick={() => setSlideIndex(i)}
            className="rounded-full transition-all duration-300"
            style={{
              width: i === slideIndex ? 20 : 6,
              height: 6,
              background: i === slideIndex ? slide.accentColor : "rgba(255,255,255,0.2)",
            }}
          />
        ))}
      </div>

      {/* ── Logo ── */}
      <motion.div
        key={`logo-${slideIndex}`}
        className="relative z-10 mb-8 text-center"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <img src={slide.logo} alt="MGL" style={{ height: 90, margin: "0 auto", filter: `drop-shadow(0 0 24px ${slide.accentColor}66)` }} />
        <motion.div
          className="mt-3 font-mono text-xs tracking-widest px-4 py-1 rounded-full inline-block"
          style={{ background: `${slide.accentColor}18`, color: slide.accentColor, border: `1px solid ${slide.accentColor}44` }}
        >
          PRIVATE ACCESS
        </motion.div>
      </motion.div>

      {/* ── Profile cards ── */}
      <div className="relative z-10 flex flex-col sm:flex-row gap-5 px-6 w-full max-w-xl">
        {PROFILES.map((p, i) => (
          <motion.div
            key={p.id}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 + i * 0.12 }}
            whileHover={{ y: -6 }}
            onClick={() => router.push(`/dashboard/${p.id}`)}
            className="flex-1 rounded-2xl overflow-hidden cursor-pointer group"
            style={{
              background: "rgba(10,10,20,0.82)",
              backdropFilter: "blur(20px)",
              border: "1.5px solid rgba(255,255,255,0.08)",
              transition: "border-color 0.3s, box-shadow 0.3s",
            }}
            onMouseEnter={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = slide.accentColor;
              el.style.boxShadow = `0 0 28px ${slide.accentColor}33`;
            }}
            onMouseLeave={e => {
              const el = e.currentTarget as HTMLElement;
              el.style.borderColor = "rgba(255,255,255,0.08)";
              el.style.boxShadow = "none";
            }}
          >
            <div className="px-6 pt-6 pb-4">
              <h2
                className="font-display"
                style={{ fontSize: "2.8rem", color: slide.accentColor, lineHeight: 1, textShadow: `0 0 20px ${slide.accentColor}44` }}
              >
                {p.displayName}
              </h2>
              <button
                className="w-full py-2.5 rounded-full text-xs font-bold tracking-widest uppercase transition-all"
                style={{
                  border: `2px solid ${slide.accentColor}`,
                  color: slide.accentColor,
                  background: "transparent",
                }}
                onMouseEnter={e => { const el = e.currentTarget; el.style.background = slide.accentColor; el.style.color = "#0a0a14"; }}
                onMouseLeave={e => { const el = e.currentTarget; el.style.background = "transparent"; el.style.color = slide.accentColor; }}
              >
                ENTER →
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
