"use client";

import { motion } from "framer-motion";
import { useState } from "react";
import toast from "react-hot-toast";

interface Game {
  id: number;
  title: string;
  coverUrl?: string;
  customCover?: string;
  status: string;
  rating?: number;
  hoursPlayed?: number;
  genres?: string;
  developer?: string;
  releaseYear?: number;
  notes?: string;
}

interface Props { game: Game; profile: string; onRefresh: () => void; }

const STATUS_LABELS: Record<string, string> = {
  playing: "Playing", completed: "Completed",
  backlog: "Backlog", plan_to_play: "Plan to Play", favorites: "Favorites",
};
const STATUS_CLASS: Record<string, string> = {
  playing: "status-playing", completed: "status-completed",
  backlog: "status-backlog", plan_to_play: "status-plan", favorites: "status-favorites",
};

export default function GameCard({ game, profile, onRefresh }: Props) {
  const [hovered, setHovered] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editData, setEditData] = useState({
    customCover: game.customCover || "",
    rating: game.rating?.toString() || "",
    hoursPlayed: game.hoursPlayed?.toString() || "",
    notes: game.notes || "",
    status: game.status,
  });

  const coverSrc = game.customCover || game.coverUrl || null;

  const handleDelete = async () => {
    if (!confirm(`Remove "${game.title}"?`)) return;
    const res = await fetch(`/api/games?id=${game.id}`, { method: "DELETE" });
    if (res.ok) { toast.success("Removed"); onRefresh(); }
    else toast.error("Failed to remove");
  };

  const handleSave = async () => {
    const res = await fetch("/api/games", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: game.id,
        customCover: editData.customCover || null,
        rating: editData.rating ? parseFloat(editData.rating) : null,
        hoursPlayed: editData.hoursPlayed ? parseFloat(editData.hoursPlayed) : null,
        notes: editData.notes || null,
        status: editData.status,
      }),
    });
    if (res.ok) { toast.success("Updated!"); setEditing(false); onRefresh(); }
    else toast.error("Failed to update");
  };

  return (
    <>
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.92, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.88 }}
        className="game-card group"
        onHoverStart={() => setHovered(true)}
        onHoverEnd={() => setHovered(false)}
      >
        {/* Cover image */}
        <div className="relative overflow-hidden" style={{ aspectRatio: "3/4" }}>
          {coverSrc ? (
            <img src={coverSrc} alt={game.title} className="game-card-img" />
          ) : (
            <div
              className="w-full h-full flex items-center justify-center font-display text-5xl"
              style={{ background: "var(--surface2)", color: "rgba(245,197,24,0.2)" }}
            >
              ?
            </div>
          )}

          {/* Gradient overlay */}
          <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, transparent 55%, rgba(18,17,30,0.95) 100%)" }} />

          {/* Status badge */}
          <div className="absolute top-2 left-2">
            <span className={`status-badge ${STATUS_CLASS[game.status] || "status-backlog"}`}>
              {STATUS_LABELS[game.status] || game.status}
            </span>
          </div>

          {/* Action buttons */}
          <motion.div
            className="absolute top-2 right-2 flex gap-1"
            initial={{ opacity: 0 }} animate={{ opacity: hovered ? 1 : 0 }}
          >
            <button
              onClick={() => setEditing(true)}
              title="Edit"
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "rgba(0,0,0,0.75)", color: "#f5c518", border: "1px solid rgba(245,197,24,0.4)" }}
            >✎</button>
            <button
              onClick={handleDelete}
              title="Remove"
              className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: "rgba(0,0,0,0.75)", color: "#f87171", border: "1px solid rgba(248,113,113,0.3)" }}
            >✕</button>
          </motion.div>

          {/* Rating badge bottom-right */}
          {game.rating != null && (
            <div
              className="absolute bottom-2 right-2 font-display text-sm px-2 py-0.5 rounded-full"
              style={{ background: "rgba(245,197,24,0.18)", color: "#f5c518", border: "1px solid rgba(245,197,24,0.35)" }}
            >
              ★ {game.rating.toFixed(1)}
            </div>
          )}
        </div>

        {/* Card body */}
        <div className="game-card-body">
          <h3
            className="font-display truncate"
            style={{ fontSize: "1.15rem", color: "var(--text)", lineHeight: 1.2 }}
            title={game.title}
          >
            {game.title}
          </h3>

          <div className="flex items-center justify-between mt-1">
            {game.developer && (
              <span className="text-xs truncate" style={{ color: "var(--muted)" }}>{game.developer}</span>
            )}
            {game.releaseYear && (
              <span className="font-mono text-xs ml-auto" style={{ color: "var(--muted)" }}>{game.releaseYear}</span>
            )}
          </div>

          {game.hoursPlayed != null && (
            <div className="font-mono text-xs mt-1" style={{ color: "var(--muted)" }}>
              ⏱ {game.hoursPlayed}h
            </div>
          )}
        </div>
      </motion.div>

      {/* ── EDIT MODAL ──────────────────────────────── */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.85)", backdropFilter: "blur(10px)" }}>
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="glass-card p-6 w-full max-w-md"
          >
            <h3 className="font-display text-2xl gold-text mb-4">EDIT — {game.title}</h3>
            <div className="space-y-3">
              <div>
                <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>CUSTOM COVER URL</label>
                <input type="url" value={editData.customCover}
                  onChange={e => setEditData({ ...editData, customCover: e.target.value })}
                  placeholder="https://... (overrides auto-fetched poster)"
                  className="mgl-input mt-1" />
              </div>
              <div>
                <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>STATUS</label>
                <select value={editData.status}
                  onChange={e => setEditData({ ...editData, status: e.target.value })}
                  className="mgl-input mt-1">
                  <option value="playing">Playing</option>
                  <option value="backlog">Backlog</option>
                  <option value="completed">Completed</option>
                  <option value="plan_to_play">Plan to Play</option>
                  <option value="favorites">Favorites</option>
                </select>
              </div>
              <div className="flex gap-3">
                <div className="flex-1">
                  <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>RATING (0–10)</label>
                  <input type="number" min="0" max="10" step="0.5"
                    value={editData.rating}
                    onChange={e => setEditData({ ...editData, rating: e.target.value })}
                    className="mgl-input mt-1" placeholder="e.g. 9.5" />
                </div>
                <div className="flex-1">
                  <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>HOURS PLAYED</label>
                  <input type="number" min="0" step="0.5"
                    value={editData.hoursPlayed}
                    onChange={e => setEditData({ ...editData, hoursPlayed: e.target.value })}
                    className="mgl-input mt-1" placeholder="0" />
                </div>
              </div>
              <div>
                <label className="font-mono text-xs" style={{ color: "var(--muted)" }}>NOTES</label>
                <textarea value={editData.notes}
                  onChange={e => setEditData({ ...editData, notes: e.target.value })}
                  rows={3} className="mgl-input mt-1 resize-none" />
              </div>
            </div>
            <div className="flex gap-3 mt-5">
              <button onClick={handleSave} className="gold-btn flex-1 justify-center">SAVE</button>
              <button onClick={() => setEditing(false)} className="gold-btn-outline flex-1 justify-center">CANCEL</button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
