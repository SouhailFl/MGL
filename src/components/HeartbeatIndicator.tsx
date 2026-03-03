"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

const FLOKI_IP = process.env.NEXT_PUBLIC_ZEROTIER_IP_FLOKI || "192.168.196.10";
const KEITASU_IP = process.env.NEXT_PUBLIC_ZEROTIER_IP_KEITASU || "192.168.196.11";
const PORT = process.env.NEXT_PUBLIC_ZEROTIER_PORT || "3000";

type ServerStatus = "checking" | "online" | "offline" | "local";

export default function HeartbeatIndicator() {
  const [status, setStatus] = useState<ServerStatus>("checking");
  const [activeServer, setActiveServer] = useState<string>("local");

  useEffect(() => {
    checkHeartbeat();
    const interval = setInterval(checkHeartbeat, 30_000);
    return () => clearInterval(interval);
  }, []);

  const checkHeartbeat = async () => {
    setStatus("checking");
    const servers = [
      { name: "Floki", ip: FLOKI_IP },
      { name: "keitasu", ip: KEITASU_IP },
    ];

    for (const server of servers) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 3000);
        const res = await fetch(`http://${server.ip}:${PORT}/api/games?profile=floki&status=playing`, {
          signal: controller.signal,
        });
        clearTimeout(timeout);
        if (res.ok) {
          setStatus("online");
          setActiveServer(server.name);
          return;
        }
      } catch {
        // try next
      }
    }

    // Fallback — assume local
    setStatus("local");
    setActiveServer("local");
  };

  const color = {
    checking: "#ffd700",
    online: "#43e97b",
    offline: "#ff4444",
    local: "var(--primary)",
  }[status];

  const label = {
    checking: "CHECKING...",
    online: `${activeServer.toUpperCase()} ONLINE`,
    offline: "OFFLINE",
    local: "LOCAL MODE",
  }[status];

  return (
    <div className="flex items-center gap-2 font-mono text-xs" style={{ color }}>
      <motion.div
        className="rounded-full"
        style={{ width: 6, height: 6, background: color }}
        animate={{ opacity: status === "checking" ? [1, 0.3, 1] : 1, scale: status === "online" ? [1, 1.3, 1] : 1 }}
        transition={{ duration: 1.5, repeat: status === "checking" ? Infinity : status === "online" ? Infinity : 0 }}
      />
      <span className="hidden sm:inline tracking-wider">{label}</span>
    </div>
  );
}
