# MyGamingList — Build Checkpoint

## Status: Phase 2 In Progress 🔧
**Last Updated:** 2026-03-02
**Context Version:** context7

---

## ✅ Completed Steps

### Phase 1 (2026-03-01)
- [x] Project scaffolded
- [x] Prisma schema (SQLite) — GameEntry, UserProfile, ActivityLog
- [x] `.env` with TheGamesDB API key + ZeroTier IPs
- [x] Tailwind config with custom theme tokens
- [x] Global CSS (gold buttons, glass cards, shimmer, status badges)
- [x] Root layout (`src/app/layout.tsx`) + Providers (Toaster)
- [x] Home page — profile selector (`src/app/page.tsx`)
- [x] Dashboard page (`src/app/dashboard/[profile]/page.tsx`)
- [x] ThemeEngine component (dropdown — Cyberpunk / Midnight / Retro)
- [x] ThemeContext (`src/context/ThemeContext.tsx`) — CSS variable injection, per-profile localStorage
- [x] ParallaxBackground component (wallpaper + scroll parallax)
- [x] MGLLogo component (dynamic logo from active theme)
- [x] GameCard component (cover, status badge, rating, edit/delete)
- [x] GameList component (grid layout, skeletons, empty state)
- [x] AddGameModal (IGDB search + manual entry)
- [x] HeartbeatIndicator (ZeroTier server status pulse)
- [x] WallpaperPicker (portal modal, TheGamesDB fanart search)
- [x] IGDB/TheGamesDB API route (`/api/igdb`)
- [x] Games CRUD API routes (`/api/games`)
- [x] Wallpapers API route (`/api/wallpapers`) — fixed filter encoding
- [x] Recommendations API route (`/api/recommendations`)
- [x] News API route (`/api/news`) — IGN, Eurogamer, Kotaku via rss2json
- [x] Discover page (`/discover/[profile]`) — news + must-play + personalized
- [x] Prisma client singleton (`src/lib/prisma.ts`)
- [x] README.md with ZeroTier hosting guide
- [x] install.bat, start-server.bat, start-production.bat, reset-and-start.bat

### Phase 2 Changes (2026-03-02)
- [x] Migrated API from IGDB → TheGamesDB (no OAuth needed, free API key)
- [x] Home page — 6-slide cycling wallpapers with matching logos & accent colors
- [x] Home page — removed subtitle from profile cards
- [x] Dashboard — removed avatar emoji and title from profile hero
- [x] Logo system — 9 logos (cyan, green, blue, purple, gold, orange, red, grey, white)
- [x] Logo-theme mapping fixed: cyberpunk→cyan, midnight→purple, retro→gold
- [x] reset-and-start.bat — now copies all 9 logos including mgl-cyan.png
- [x] WallpaperPicker — rebuilt with React portal (escapes navbar stacking context)
- [x] WallpaperPicker — fixed API (removed broken filter[type] param)
- [x] Recommendations — replaced broken hardcoded IDs with title-based search
- [x] Recommendations — curated list: Elden Ring, RDR2, GoW, Witcher 3, Cyberpunk 2077, BG3, Sekiro, Hollow Knight, Hades, DS3, Ghost of Tsushima, RE Village
- [x] News — fixed feed fetching via rss2json.com proxy (bypasses 403 blocks)
- [x] Discover page — full redesign: News → Based on Taste → Must-Play

---

## 🚀 How to Start

**Normal start (most common):**
```
reset-and-start.bat
```
This copies logos → clears cache → starts dev server.

**Production (share with keitasu):**
```
start-production.bat
```

**Open:** `http://localhost:3000`

---

## 🌐 ZeroTier Setup (to share with keitasu)

Your ZeroTier IP (Floki): `10.87.63.67` — already set in `.env`

keitasu needs to:
1. Install ZeroTier from https://www.zerotier.com/download/
2. Join the same network
3. Send you their ZeroTier IP
4. You add it to `.env`: `NEXT_PUBLIC_ZEROTIER_IP_KEITASU=<their_ip>`

Then keitasu opens: `http://10.87.63.67:3000` in their browser.
You both run `start-production.bat` — whichever laptop is on serves the app.
Database is on OneDrive so it syncs between both.

**Firewall:** Run `open-firewall-port.bat` as Administrator once to allow port 3000.

---

## 📁 Project Structure

```
mygaminglist/
├── prisma/
│   └── schema.prisma
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx                    # Home — animated profile selector
│   │   ├── dashboard/[profile]/page.tsx
│   │   ├── discover/[profile]/page.tsx # News + recommendations
│   │   └── api/
│   │       ├── games/route.ts          # CRUD
│   │       ├── igdb/route.ts           # TheGamesDB game search
│   │       ├── wallpapers/route.ts     # TheGamesDB fanart search
│   │       ├── recommendations/route.ts
│   │       └── news/route.ts           # IGN + Eurogamer + Kotaku RSS
│   ├── components/
│   │   ├── ThemeEngine.tsx             # Theme switcher dropdown
│   │   ├── ParallaxBackground.tsx      # Wallpaper + parallax
│   │   ├── WallpaperPicker.tsx         # Portal modal wallpaper search
│   │   ├── MGLLogo.tsx                 # Theme-aware logo
│   │   ├── HeartbeatIndicator.tsx      # ZeroTier status
│   │   ├── GameCard.tsx                # Game card (edit/delete)
│   │   ├── GameList.tsx                # Game grid
│   │   ├── AddGameModal.tsx            # Add game modal
│   │   └── Providers.tsx               # Toaster wrapper
│   ├── context/
│   │   └── ThemeContext.tsx            # Theme + wallpaper state
│   ├── lib/
│   │   └── prisma.ts
│   └── styles/
│       └── globals.css
├── Pics/                               # Source logo files (9 colors)
├── public/logos/                       # Compiled logo files (copied by reset-and-start.bat)
├── .env
├── checkpoint.md
├── reset-and-start.bat                 # ← USE THIS to start normally
├── start-production.bat                # ← USE THIS to share with keitasu
└── open-firewall-port.bat              # Run once as Admin for ZeroTier
```

---

## 🔮 Phase 3 Roadmap
- [ ] Profile stats page (hours, completion %, genre breakdown chart)
- [ ] Game detail page with full metadata
- [ ] Search bar in dashboard
- [ ] Export list as PNG showcase card
- [ ] keitasu ZeroTier IP setup
