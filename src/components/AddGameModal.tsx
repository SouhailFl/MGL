"use client";

import { motion } from "framer-motion";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";

interface Props {
  profile: string;
  onClose: () => void;
  onSuccess: () => void;
}

interface GameResult {
  id: number;
  name: string;
  cover?: { url: string } | null;
  coverLarge?: string | null;
  first_release_date?: number | null;
  genres?: { name: string }[];
  rating?: string | null;
  summary?: string | null;
  developer?: string | null;
}

export default function AddGameModal({ profile, onClose, onSuccess }: Props) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<GameResult[]>([]);
  const [selected, setSelected] = useState<GameResult | null>(null);
  const [searching, setSearching] = useState(false);
  const [status, setStatus] = useState("backlog");
  const [rating, setRating] = useState("");
  const [hoursPlayed, setHoursPlayed] = useState("");
  const [notes, setNotes] = useState("");
  const [customCover, setCustomCover] = useState("");
  const [manualMode, setManualMode] = useState(false);
  const [manualTitle, setManualTitle] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.length >= 2 && !manualMode) {
        searchGames(query);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [query]);

  const searchGames = async (q: string) => {
    setSearching(true);
    try {
      const res = await fetch(`/api/igdb?query=${encodeURIComponent(q)}`);
      const data = await res.json();
      if (data.error) {
        toast.error(data.error);
        setResults([]);
      } else {
        setResults(data.results || []);
      }
    } catch {
      toast.error("Search failed — check your API key in .env");
    } finally {
      setSearching(false);
    }
  };

  const handleSave = async () => {
    const title = selected?.name || manualTitle;
    if (!title) {
      toast.error("Game title is required");
      return;
    }
    setSaving(true);
    try {
      // Use large cover for storage, thumb was only for the dropdown preview
      const coverUrl = customCover || selected?.coverLarge || selected?.cover?.url || null;

      const genres = selected?.genres?.map((g) => g.name) || [];
      const releaseYear = selected?.first_release_date ?? null;

      const res = await fetch("/api/games", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          profile,
          igdbId: selected?.id ?? null,
          title,
          coverUrl,
          customCover: customCover || null,
          status,
          rating: rating ? parseFloat(rating) : null,
          hoursPlayed: hoursPlayed ? parseFloat(hoursPlayed) : null,
          notes: notes || null,
          genres: genres.length ? JSON.stringify(genres) : null,
          developer: selected?.developer || null,
          releaseYear,
          igdbRating: null,
        }),
      });

      if (res.ok) {
        toast.success(`"${title}" added!`);
        onSuccess();
      } else {
        const err = await res.json();
        toast.error(err.error || "Failed to add game");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(12px)" }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ scale: 0.85, opacity: 0, y: 30 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.85, opacity: 0, y: 30 }}
        className="glass-card w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        style={{ padding: "2rem" }}
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-3xl neon-text">ADD GAME</h2>
          <button onClick={onClose} className="font-mono text-sm" style={{ color: "var(--muted)" }}>
            ✕ CLOSE
          </button>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mb-4">
          {[
            { id: false, label: "SEARCH DATABASE" },
            { id: true, label: "MANUAL ENTRY" },
          ].map((mode) => (
            <button
              key={String(mode.id)}
              onClick={() => { setManualMode(mode.id); setSelected(null); setResults([]); }}
              className="font-mono text-xs px-3 py-1 rounded border transition-all"
              style={{
                borderColor: manualMode === mode.id ? "var(--primary)" : "var(--border)",
                color: manualMode === mode.id ? "var(--primary)" : "var(--muted)",
                background: manualMode === mode.id ? "rgba(0,255,225,0.08)" : "transparent",
              }}
            >
              {mode.label}
            </button>
          ))}
        </div>

        {/* Search */}
        {!manualMode ? (
          <>
            <input
              type="text"
              value={query}
              onChange={(e) => { setQuery(e.target.value); setSelected(null); }}
              placeholder="Search — e.g. Elden Ring, Cyberpunk 2077..."
              className="w-full px-4 py-3 rounded font-body text-sm mb-3"
              style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)", outline: "none" }}
              autoFocus
            />

            {searching && (
              <div className="font-mono text-xs mb-3" style={{ color: "var(--muted)" }}>
                SEARCHING...
              </div>
            )}

            {results.length > 0 && !selected && (
              <div className="mb-4 rounded overflow-hidden" style={{ border: "1px solid var(--border)", maxHeight: 240, overflowY: "auto" }}>
                {results.map((r) => (
                  <button
                    key={r.id}
                    onClick={() => { setSelected(r); setResults([]); setQuery(""); }}
                    className="w-full flex items-center gap-3 px-3 py-2 text-left hover:bg-white/5 transition-colors"
                    style={{ borderBottom: "1px solid var(--border)" }}
                  >
                    {r.cover?.url && (
                      <img src={r.cover.url} alt={r.name} className="w-8 h-10 object-cover rounded flex-shrink-0" />
                    )}
                    <div>
                      <div className="font-body font-semibold text-sm" style={{ color: "var(--text)" }}>{r.name}</div>
                      {r.first_release_date && (
                        <div className="font-mono text-xs" style={{ color: "var(--muted)" }}>{r.first_release_date}</div>
                      )}
                    </div>
                  </button>
                ))}
              </div>
            )}

            {selected && (
              <div className="flex gap-4 mb-4 p-3 rounded" style={{ background: "var(--surface2)", border: "1px solid var(--primary)" }}>
                {selected.cover?.url && (
                  <img src={selected.cover.url} alt={selected.name} className="w-16 h-20 object-cover rounded flex-shrink-0" />
                )}
                <div>
                  <div className="font-display text-xl" style={{ color: "var(--primary)" }}>{selected.name}</div>
                  {selected.first_release_date && (
                    <div className="font-mono text-xs" style={{ color: "var(--muted)" }}>{selected.first_release_date}</div>
                  )}
                  {selected.genres && selected.genres.length > 0 && (
                    <div className="font-mono text-xs mt-1" style={{ color: "var(--muted)" }}>
                      {selected.genres.map((g) => g.name).join(" · ")}
                    </div>
                  )}
                  <button onClick={() => setSelected(null)} className="font-mono text-xs mt-2" style={{ color: "var(--secondary)" }}>
                    ✕ Clear
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="mb-4">
            <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>GAME TITLE *</label>
            <input
              type="text"
              value={manualTitle}
              onChange={(e) => setManualTitle(e.target.value)}
              placeholder="Enter game title..."
              className="w-full mt-1 px-4 py-3 rounded font-body text-sm"
              style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)", outline: "none" }}
              autoFocus
            />
          </div>
        )}

        {/* Common fields */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          <div>
            <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>STATUS</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded font-body text-sm"
              style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }}
            >
              <option value="playing">Playing</option>
              <option value="backlog">Backlog</option>
              <option value="completed">Completed</option>
              <option value="plan_to_play">Plan to Play</option>
              <option value="favorites">Favorites</option>
            </select>
          </div>
          <div>
            <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>RATING (0–10)</label>
            <input
              type="number" min="0" max="10" step="0.5"
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="w-full mt-1 px-3 py-2 rounded font-body text-sm"
              style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }}
              placeholder="e.g. 9.5"
            />
          </div>
        </div>

        <div className="mb-3">
          <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>HOURS PLAYED</label>
          <input
            type="number" min="0" step="0.5"
            value={hoursPlayed}
            onChange={(e) => setHoursPlayed(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded font-body text-sm"
            style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }}
            placeholder="0"
          />
        </div>

        <div className="mb-3">
          <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>
            CUSTOM POSTER URL <span style={{ color: "var(--muted)", fontWeight: 400 }}>(overrides auto-fetched)</span>
          </label>
          <input
            type="url"
            value={customCover}
            onChange={(e) => setCustomCover(e.target.value)}
            className="w-full mt-1 px-3 py-2 rounded font-body text-sm"
            style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }}
            placeholder="https://..."
          />
        </div>

        <div className="mb-5">
          <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>NOTES</label>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            className="w-full mt-1 px-3 py-2 rounded font-body text-sm resize-none"
            style={{ background: "var(--surface2)", color: "var(--text)", border: "1px solid var(--border)" }}
            placeholder="Your thoughts..."
          />
        </div>

        <button onClick={handleSave} disabled={saving} className="neon-btn w-full">
          <span>{saving ? "SAVING..." : "ADD TO LIST"}</span>
        </button>
      </motion.div>
    </div>
  );
}
