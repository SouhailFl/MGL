"use client";
import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";
import ParallaxBackground from "@/components/ParallaxBackground";
import ThemeEngine from "@/components/ThemeEngine";
import WallpaperPicker from "@/components/WallpaperPicker";
import MGLLogo from "@/components/MGLLogo";
import GameList from "@/components/GameList";
import AddGameModal from "@/components/AddGameModal";
import HeartbeatIndicator from "@/components/HeartbeatIndicator";

const PROFILES: Record<string, { displayName: string; accentColor: string }> = {
  floki:   { displayName: "FLOKI",   accentColor: "#f5c518" },
  keitasu: { displayName: "KEITASU", accentColor: "#9b5de5" },
};

const STATUS_TABS = [
  { key: "all", label: "All" }, { key: "playing", label: "Playing" },
  { key: "backlog", label: "Backlog" }, { key: "completed", label: "Completed" },
  { key: "plan_to_play", label: "Plan to Play" }, { key: "favorites", label: "Favorites" },
];

function DashboardContent() {
  const params = useParams();
  const router = useRouter();
  const profileKey = (params.profile as string)?.toLowerCase();
  const profile = PROFILES[profileKey];
  const { theme } = useTheme();

  const [activeTab, setActiveTab] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile) { router.push("/"); return; }
    fetchGames();
  }, [profileKey, activeTab]);

  const fetchGames = async () => {
    setLoading(true);
    try {
      const status = activeTab === "all" ? "" : `&status=${activeTab}`;
      const res = await fetch(`/api/games?profile=${profileKey}${status}`);
      const data = await res.json();
      setGames(data.games || []);
    } finally { setLoading(false); }
  };

  if (!profile) return null;

  const stats = {
    playing:   games.filter(g => g.status === "playing").length,
    completed: games.filter(g => g.status === "completed").length,
    backlog:   games.filter(g => g.status === "backlog").length,
    total:     games.length,
  };

  const accent = theme.accentColor;

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ParallaxBackground profile={profileKey} />

      {/* ── TRANSPARENT BLURRY NAVBAR ── */}
      <div className="sticky top-0 z-30 px-0">
        <nav className="flex items-center justify-between px-6 py-3 w-full"
          style={{ background: "var(--nav-bg)", backdropFilter: "blur(24px)", borderBottom: "1px solid var(--border)" }}>
          {/* Logo */}
          <button onClick={() => router.push("/")} className="hover:opacity-80 transition-opacity">
            <MGLLogo height={36} />
          </button>

          {/* Center tabs — hidden on mobile */}
          <div className="hidden md:flex gap-1">
            {STATUS_TABS.map(tab => (
              <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all"
                style={{
                  color: activeTab === tab.key ? accent : "var(--muted)",
                  background: activeTab === tab.key ? `${accent}18` : "transparent",
                  border: `1px solid ${activeTab === tab.key ? accent : "transparent"}`,
                }}>
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right controls */}
          <div className="flex items-center gap-2">
            <HeartbeatIndicator />
            <button onClick={() => router.push(`/discover/${profileKey}`)}
              className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase transition-all hidden sm:flex items-center gap-1"
              style={{ border: "1.5px solid var(--border)", color: "var(--muted)", background: "transparent" }}>
              🔭 Discover
            </button>
            <WallpaperPicker />
            <ThemeEngine />
          </div>
        </nav>
      </div>

      {/* ── PROFILE HERO ── */}
      <div className="relative z-10 px-4 pt-6 max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl overflow-hidden mb-6"
          style={{ border: `1px solid ${accent}33` }}>
          {/* Banner */}
          <div className="relative h-32 overflow-hidden">
            <div className="absolute inset-0" style={{ background: `linear-gradient(135deg, ${accent}22, transparent)` }} />
            <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent, rgba(14,13,26,1))" }} />
          </div>
          {/* Info */}
          <div className="px-6 pb-5 -mt-4 flex flex-col sm:flex-row items-start sm:items-end gap-4"
            style={{ background: "var(--card-bg)", backdropFilter: "blur(12px)" }}>
            <div className="flex-1">
              <h1 className="font-display" style={{ fontSize: "3rem", color: accent, lineHeight: 1, textShadow: `0 0 30px ${accent}44` }}>
                {profile.displayName}
              </h1>
            </div>
            {/* Stats */}
            <div className="flex gap-6">
              {[["PLAYING",stats.playing,"#4ade80"],["DONE",stats.completed,accent],["BACKLOG",stats.backlog,"var(--muted)"],["TOTAL",stats.total,"var(--text)"]].map(([l,v,c]) => (
                <div key={l as string} className="text-center">
                  <div className="font-display text-3xl" style={{ color: c as string, lineHeight: 1 }}>{v}</div>
                  <div className="font-mono text-xs mt-0.5" style={{ color: "var(--muted)" }}>{l}</div>
                </div>
              ))}
            </div>
            <button onClick={() => setShowAdd(true)} className="gold-btn">+ ADD GAME</button>
          </div>
        </motion.div>

        {/* Mobile status tabs */}
        <div className="flex gap-2 mb-5 flex-wrap md:hidden">
          {STATUS_TABS.map(tab => (
            <button key={tab.key} onClick={() => setActiveTab(tab.key)}
              className="px-3 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase border transition-all"
              style={{
                borderColor: activeTab === tab.key ? accent : "rgba(255,255,255,0.1)",
                color: activeTab === tab.key ? accent : "var(--muted)",
                background: activeTab === tab.key ? `${accent}18` : "transparent",
              }}>
              {tab.label}
            </button>
          ))}
        </div>

        <GameList games={games} loading={loading} profile={profileKey} onRefresh={fetchGames} />
        <div className="h-16" />
      </div>

      <AnimatePresence>
        {showAdd && (
          <AddGameModal profile={profileKey} onClose={() => setShowAdd(false)}
            onSuccess={() => { setShowAdd(false); fetchGames(); }} />
        )}
      </AnimatePresence>
    </div>
  );
}

export default function DashboardPage() {
  const params = useParams();
  const profile = (params.profile as string)?.toLowerCase() || "floki";
  return (
    <ThemeProvider profile={profile}>
      <DashboardContent />
    </ThemeProvider>
  );
}
