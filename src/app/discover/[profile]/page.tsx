"use client";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { ThemeProvider } from "@/context/ThemeContext";
import ParallaxBackground from "@/components/ParallaxBackground";
import MGLLogo from "@/components/MGLLogo";
import ThemeEngine from "@/components/ThemeEngine";
import HeartbeatIndicator from "@/components/HeartbeatIndicator";
import toast from "react-hot-toast";

interface Game { id: number; title: string; coverUrl: string; overview: string; }

interface NewsItem {
  title: string;
  url: string;
  image: string | null;
  source: string;
  publishedAt: string;
  description: string;
}

// ── Skeletons ────────────────────────────────────────────────────────────────
function GameSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)" }}>
      <div className="shimmer-bg" style={{ aspectRatio: "3/4" }} />
      <div style={{ padding: "0.85rem 1rem" }}>
        <div className="shimmer-bg rounded" style={{ height: 16, width: "70%", marginBottom: 8 }} />
        <div className="shimmer-bg rounded" style={{ height: 11, width: "90%" }} />
      </div>
    </div>
  );
}

function NewsSkeleton() {
  return (
    <div className="rounded-2xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
      <div className="shimmer-bg" style={{ aspectRatio: "16/9" }} />
      <div style={{ padding: "0.85rem 1rem" }}>
        <div className="shimmer-bg rounded" style={{ height: 11, width: "25%", marginBottom: 8 }} />
        <div className="shimmer-bg rounded" style={{ height: 16, width: "90%", marginBottom: 6 }} />
        <div className="shimmer-bg rounded" style={{ height: 11, width: "100%" }} />
      </div>
    </div>
  );
}

// ── Game card ─────────────────────────────────────────────────────────────────
function GameCard({ game, onAdd, adding }: { game: Game; onAdd: () => void; adding: boolean }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="game-card group"
    >
      <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
        <img
          src={game.coverUrl} alt={game.title} className="game-card-img"
          onError={e => { (e.currentTarget.closest(".game-card") as HTMLElement).style.display = "none"; }}
        />
        <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 55%, rgba(14,13,26,0.98) 100%)" }} />
        <div
          className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          style={{ background: "rgba(0,0,0,0.52)", backdropFilter: "blur(3px)" }}
        >
          <button onClick={onAdd} disabled={adding} className="gold-btn" style={{ fontSize: "0.7rem", padding: "8px 18px" }}>
            {adding ? "Adding…" : "+ Plan to Play"}
          </button>
        </div>
      </div>
      <div className="game-card-body">
        <h3 className="font-display truncate" style={{ fontSize: "1rem", color: "var(--text)" }} title={game.title}>
          {game.title}
        </h3>
        {game.overview && (
          <p className="line-clamp-2 mt-1" style={{ fontSize: "0.7rem", color: "var(--muted)", lineHeight: 1.5 }}>
            {game.overview}
          </p>
        )}
      </div>
    </motion.div>
  );
}

// ── News card ─────────────────────────────────────────────────────────────────
const SOURCE_COLORS: Record<string, string> = {
  IGN: "#ff2020", Eurogamer: "#ff6b00", Kotaku: "#00d8c8",
};

function NewsCard({ item, index }: { item: NewsItem; index: number }) {
  const color = SOURCE_COLORS[item.source] ?? "var(--primary)";
  const dateStr = item.publishedAt
    ? new Date(item.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })
    : "RECENT";

  return (
    <motion.a
      href={item.url} target="_blank" rel="noopener noreferrer"
      initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.04 }}
      style={{
        display: "block", textDecoration: "none",
        background: "var(--surface)", border: "1px solid var(--border)",
        borderRadius: "1rem", overflow: "hidden", cursor: "pointer",
        transition: "border-color 0.22s, transform 0.22s, box-shadow 0.22s",
      }}
      onMouseEnter={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = color;
        el.style.transform = "translateY(-4px)";
        el.style.boxShadow = `0 12px 30px rgba(0,0,0,0.5)`;
      }}
      onMouseLeave={e => {
        const el = e.currentTarget as HTMLElement;
        el.style.borderColor = "var(--border)";
        el.style.transform = "translateY(0)";
        el.style.boxShadow = "none";
      }}
    >
      {/* Thumbnail */}
      <div style={{ aspectRatio: "16/9", overflow: "hidden", background: "var(--surface2)", position: "relative", flexShrink: 0 }}>
        {item.image ? (
          <img
            src={item.image} alt={item.title}
            style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
            onError={e => { (e.currentTarget.parentElement as HTMLElement).style.background = "var(--surface2)"; (e.currentTarget as HTMLElement).style.display = "none"; }}
          />
        ) : (
          <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", color: "var(--muted)" }}>📰</div>
        )}
        {/* Source badge */}
        <span style={{
          position: "absolute", top: 8, left: 8,
          background: color, color: "#fff",
          fontSize: "0.58rem", fontWeight: 800,
          letterSpacing: "0.12em", textTransform: "uppercase",
          padding: "3px 9px", borderRadius: "999px",
        }}>{item.source}</span>
      </div>
      {/* Body */}
      <div style={{ padding: "0.8rem 1rem 1rem" }}>
        <p style={{ fontSize: "0.6rem", fontFamily: "'Share Tech Mono', monospace", color: "var(--muted)", marginBottom: "0.3rem" }}>
          {dateStr}
        </p>
        <h3 style={{
          fontSize: "0.88rem", fontWeight: 700, color: "var(--text)", lineHeight: 1.35, marginBottom: "0.35rem",
          display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
        }}>
          {item.title}
        </h3>
        {item.description && (
          <p style={{
            fontSize: "0.7rem", color: "var(--muted)", lineHeight: 1.5,
            display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
          }}>
            {item.description}
          </p>
        )}
      </div>
    </motion.a>
  );
}

// ── Section header ─────────────────────────────────────────────────────────
function SectionHeader({ label, icon }: { label: string; icon: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", marginBottom: "1.25rem" }}>
      <span style={{ fontSize: "1.2rem" }}>{icon}</span>
      <div className="section-pill">{label}</div>
      <div style={{ flex: 1, height: 1, background: "var(--border)" }} />
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
function DiscoverContent() {
  const params = useParams();
  const router = useRouter();
  const profile = (params.profile as string)?.toLowerCase();

  const [featured, setFeatured]       = useState<Game[]>([]);
  const [personalized, setPersonalized] = useState<Game[]>([]);
  const [news, setNews]               = useState<NewsItem[]>([]);
  const [loadingGames, setLoadingGames] = useState(true);
  const [loadingNews, setLoadingNews]   = useState(true);
  const [addingId, setAddingId]         = useState<number | null>(null);

  // Load games from our API
  useEffect(() => {
    fetch(`/api/recommendations?profile=${profile}`)
      .then(r => r.json())
      .then(d => { setFeatured(d.featured || []); setPersonalized(d.personalized || []); })
      .catch(() => toast.error("Failed to load recommendations"))
      .finally(() => setLoadingGames(false));
  }, [profile]);

  // Fetch news from server-side route
  useEffect(() => {
    fetch("/api/news")
      .then(r => r.json())
      .then(d => setNews(d.news || []))
      .catch(() => {})
      .finally(() => setLoadingNews(false));
  }, []);

  const quickAdd = async (game: Game) => {
    setAddingId(game.id);
    try {
      const res = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ profile, igdbId: game.id, title: game.title, coverUrl: game.coverUrl, status: "plan_to_play" }),
      });
      if (res.ok) toast.success(`"${game.title}" added to Plan to Play!`);
      else toast.error("Already in your list");
    } catch { toast.error("Failed to add"); }
    finally { setAddingId(null); }
  };

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ParallaxBackground profile={profile} />

      {/* Navbar */}
      <div className="sticky top-4 z-30 px-4">
        <nav className="mx-auto flex items-center justify-between px-5 py-2.5 rounded-full"
          style={{ maxWidth: 1100, background: "var(--nav-bg)", backdropFilter: "blur(20px)", border: "1.5px solid var(--border)" }}>
          <button onClick={() => router.push(`/dashboard/${profile}`)} className="hover:opacity-80 transition-opacity">
            <MGLLogo height={32} />
          </button>
          <span className="font-display text-xl tracking-widest" style={{ color: "var(--primary)" }}>DISCOVER</span>
          <div className="flex items-center gap-2">
            <HeartbeatIndicator />
            <ThemeEngine />
          </div>
        </nav>
      </div>

      <div className="relative z-10 px-4 pt-10 pb-20 mx-auto" style={{ maxWidth: 1200 }}>

        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: "2.5rem" }}>
          <h1 className="font-display" style={{ fontSize: "clamp(2.5rem,6vw,5rem)", color: "var(--primary)", lineHeight: 1 }}>
            DISCOVER<br />NEW GAMES
          </h1>
          <p style={{ marginTop: "0.5rem", fontSize: "0.85rem", color: "var(--muted)" }}>
            Handpicked must-play titles &amp; latest gaming news
          </p>
        </motion.div>

        {/* Gaming News */}
        <section style={{ marginBottom: "3.5rem" }}>
          <SectionHeader label="Gaming News" icon="📰" />
          {loadingNews ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
              {Array.from({ length: 6 }).map((_, i) => <NewsSkeleton key={i} />)}
            </div>
          ) : news.length > 0 ? (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1rem" }}>
              {news.map((item, i) => <NewsCard key={i} item={item} index={i} />)}
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "3rem 0", color: "var(--muted)" }}>
              <div style={{ fontSize: "2.5rem", marginBottom: "0.5rem" }}>📡</div>
              <p className="font-mono" style={{ fontSize: "0.8rem" }}>News unavailable — check your connection</p>
            </div>
          )}
        </section>

        {/* Based on Your Taste */}
        {(loadingGames || personalized.length > 0) && (
          <section style={{ marginBottom: "3.5rem" }}>
            <SectionHeader label="Based on Your Taste" icon="🎯" />
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "1rem" }}>
              {loadingGames
                ? Array.from({ length: 4 }).map((_, i) => <GameSkeleton key={i} />)
                : personalized.map(g => <GameCard key={g.id} game={g} adding={addingId === g.id} onAdd={() => quickAdd(g)} />)
              }
            </div>
          </section>
        )}

        {/* Must-Play */}
        <section>
          <SectionHeader label="Must-Play Games" icon="🏆" />
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))", gap: "1rem" }}>
            {loadingGames
              ? Array.from({ length: 12 }).map((_, i) => <GameSkeleton key={i} />)
              : featured.map(g => <GameCard key={g.id} game={g} adding={addingId === g.id} onAdd={() => quickAdd(g)} />)
            }
          </div>
        </section>

      </div>
    </div>
  );
}

export default function DiscoverPage() {
  const params = useParams();
  const profile = (params.profile as string)?.toLowerCase() || "floki";
  return (
    <ThemeProvider profile={profile}>
      <DiscoverContent />
    </ThemeProvider>
  );
}
