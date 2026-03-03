# MyGamingList 🎮

A private, high-end game tracking dashboard for **Floki** & **keitasu**.  
Built with Next.js 14, Tailwind CSS, Framer Motion, Prisma + SQLite, and TheGamesDB API.

Both players host the app on their own laptop and connect via **ZeroTier** — a private VPN tunnel.  
If one laptop is offline, the other automatically serves the app (round-robin failover via the HeartbeatIndicator).

---

## ⚡ Quick Start (First Time)

### Step 1 — Clone the repo
```
git clone https://github.com/YOUR_USERNAME/mygaminglist.git
cd mygaminglist
```

### Step 2 — Create your `.env` file
Copy the template and fill in your values:
```
copy .env.example .env
```
Then open `.env` and fill in:
- Your **TheGamesDB API key** (free — see below)
- Your **ZeroTier IP** (see ZeroTier section below)

### Step 3 — Get a free TheGamesDB API key
1. Go to: https://forums.thegamesdb.net/viewforum.php?f=10
2. Register and request a free API key
3. Paste it into `.env` as `THEGAMESDB_API_KEY=your_key_here`

### Step 4 — Install & initialize
Run as Administrator:
```
install.bat
```
This installs Node dependencies, generates the Prisma client, and creates your local SQLite database.

### Step 5 — Start the server
```
reset-and-start.bat
```
Open your browser at: **http://localhost:3000**

---

## 🌐 ZeroTier Setup (for sharing between Floki & keitasu)

ZeroTier creates a private encrypted tunnel between two laptops — no port forwarding, no public IP needed.

### One-time setup (both of you do this)

**1. Install ZeroTier**
Download from: https://www.zerotier.com/download/

**2. Create or join the network**
- Floki: create a network at https://my.zerotier.com → note the **Network ID**
- keitasu: open ZeroTier system tray → **Join Network** → paste Floki's Network ID
- Floki: go to https://my.zerotier.com → authorize keitasu's machine

**3. Get your ZeroTier IP**
Open ZeroTier → click your network → note the **Managed Address** (e.g. `10.87.63.67`)

**4. Update `.env` on both laptops**
```env
NEXT_PUBLIC_ZEROTIER_IP_FLOKI=10.87.63.67      # Floki's ZeroTier IP
NEXT_PUBLIC_ZEROTIER_IP_KEITASU=10.87.63.XX    # keitasu's ZeroTier IP
```
Each of you fills in **both** IPs once you know them.

**5. Open port 3000 through Windows Firewall**
Run as Administrator (once):
```
open-firewall-port.bat
```

**6. Start the server**
```
start-production.bat
```

**7. Access from your friend's browser**
keitasu opens: `http://10.87.63.67:3000`  
Floki opens: `http://KEITASU_ZEROTIER_IP:3000`

The **HeartbeatIndicator** in the navbar automatically checks who is online every 30 seconds and shows the status.

---

## 📁 Project Structure

```
mygaminglist/
├── prisma/
│   └── schema.prisma           # Database schema
├── src/
│   ├── app/
│   │   ├── page.tsx            # Home — animated profile selector
│   │   ├── dashboard/[profile]/page.tsx
│   │   ├── discover/[profile]/page.tsx   # News + recommendations
│   │   └── api/
│   │       ├── games/          # CRUD for game entries
│   │       ├── igdb/           # TheGamesDB game search
│   │       ├── wallpapers/     # TheGamesDB fanart/wallpaper search
│   │       ├── recommendations/# Curated + personalized game picks
│   │       └── news/           # IGN + Eurogamer + Kotaku RSS
│   ├── components/
│   │   ├── ThemeEngine.tsx     # Theme switcher (Cyberpunk/Midnight/Retro)
│   │   ├── WallpaperPicker.tsx # Dashboard wallpaper picker
│   │   ├── MGLLogo.tsx         # Theme-aware MGL logo
│   │   ├── HeartbeatIndicator.tsx  # ZeroTier server status
│   │   ├── ParallaxBackground.tsx
│   │   ├── GameCard.tsx
│   │   ├── GameList.tsx
│   │   ├── AddGameModal.tsx
│   │   └── Providers.tsx
│   ├── context/
│   │   └── ThemeContext.tsx    # Theme + wallpaper state (per-profile)
│   └── styles/
│       └── globals.css
├── Pics/                       # MGL logo source files (9 color variants)
├── public/logos/               # Compiled logos (copied by reset-and-start.bat)
├── .env.example                # ← Copy this to .env and fill in your values
├── install.bat                 # ← Run once on first setup
├── reset-and-start.bat         # ← Use this to start normally (dev)
├── start-production.bat        # ← Use this to share via ZeroTier
└── open-firewall-port.bat      # ← Run once as Admin for ZeroTier
```

---

## 🎨 Themes

| Theme | Accent | Logo |
|-------|--------|------|
| Cyberpunk Neon | `#00ffe1` cyan | mgl-cyan |
| Midnight Dark | `#9b5de5` purple | mgl-purple |
| Retro Gold | `#f5c518` gold | mgl-gold |

Theme + wallpaper are saved per-profile in localStorage.

---

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS + Framer Motion |
| Database | SQLite via Prisma ORM |
| Game API | TheGamesDB |
| News | IGN + Eurogamer + Kotaku RSS |
| Network | ZeroTier P2P VPN |
| Fonts | Bangers, Exo 2, Share Tech Mono |

---

## 🔑 Available Scripts

| Script | Purpose |
|--------|---------|
| `reset-and-start.bat` | Copy logos + clear cache + start dev server |
| `start-production.bat` | Build + start production server (for ZeroTier) |
| `install.bat` | First-time install (run once) |
| `open-firewall-port.bat` | Allow port 3000 through Windows Firewall |
