"use client";

import { motion, AnimatePresence } from "framer-motion";
import GameCard from "./GameCard";

interface Props {
  games: any[];
  loading: boolean;
  profile: string;
  onRefresh: () => void;
}

export default function GameList({ games, loading, profile, onRefresh }: Props) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="rounded-2xl overflow-hidden" style={{ aspectRatio: "3/4" }}>
            <div className="shimmer-bg w-full h-full" />
          </div>
        ))}
      </div>
    );
  }

  if (!games.length) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex flex-col items-center justify-center py-28 text-center"
      >
        <div className="text-6xl mb-4">🎮</div>
        <h3 className="font-display gold-text" style={{ fontSize: "2.5rem" }}>NO GAMES YET</h3>
        <p className="font-mono text-sm mt-2" style={{ color: "var(--muted)" }}>
          Add your first game to start your list
        </p>
      </motion.div>
    );
  }

  return (
    <motion.div
      layout
      className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4"
    >
      <AnimatePresence mode="popLayout">
        {games.map(game => (
          <GameCard key={game.id} game={game} profile={profile} onRefresh={onRefresh} />
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
