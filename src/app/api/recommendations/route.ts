import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

const BASE = "https://api.thegamesdb.net";
const API_KEY = process.env.THEGAMESDB_API_KEY!;

// Curated must-play titles (always shown)
const MUST_PLAY_TITLES = [
  "Elden Ring",
  "Red Dead Redemption 2",
  "God of War",
  "The Witcher 3: Wild Hunt",
  "Cyberpunk 2077",
  "Baldur's Gate 3",
  "Sekiro: Shadows Die Twice",
  "Hollow Knight",
  "Hades",
  "Dark Souls III",
  "Ghost of Tsushima",
  "Resident Evil Village",
];

// Genre → curated modern game titles (no old trash)
const GENRE_RECOMMENDATIONS: Record<string, string[]> = {
  "Action":         ["Devil May Cry 5", "Batman: Arkham Knight", "Control", "Death Stranding", "Doom Eternal"],
  "RPG":            ["Elden Ring", "Baldur's Gate 3", "Dragon Age: Inquisition", "Persona 5 Royal", "Final Fantasy XVI"],
  "Adventure":      ["The Legend of Zelda: Breath of the Wild", "Uncharted 4", "Horizon Zero Dawn", "Death Stranding"],
  "Shooter":        ["Doom Eternal", "Titanfall 2", "Halo Infinite", "Destiny 2", "Metro Exodus"],
  "Platform":       ["Celeste", "Ori and the Will of the Wisps", "Ratchet and Clank: Rift Apart", "Hollow Knight"],
  "Strategy":       ["Total War: Warhammer III", "XCOM 2", "Civilization VI", "Into the Breach", "Divinity: Original Sin 2"],
  "Simulation":     ["Stardew Valley", "Cities: Skylines", "Planet Zoo", "No Man's Sky"],
  "Sports":         ["FIFA 23", "NBA 2K23", "Tony Hawk's Pro Skater 1+2", "Rocket League"],
  "Fighting":       ["Street Fighter 6", "Mortal Kombat 11", "Tekken 7", "Guilty Gear Strive"],
  "Horror":         ["Resident Evil Village", "The Medium", "Little Nightmares II", "Returnal", "Alan Wake 2"],
  "Stealth":        ["Hitman 3", "Dishonored 2", "Metal Gear Solid V", "Shadow of the Tomb Raider"],
  "Survival":       ["The Long Dark", "Green Hell", "Subnautica", "Grounded"],
  "Puzzle":         ["Portal 2", "The Witness", "Return of the Obra Dinn", "Outer Wilds"],
  "Racing":         ["Forza Horizon 5", "Gran Turismo 7", "Need for Speed Heat"],
  "Open World":     ["Red Dead Redemption 2", "Cyberpunk 2077", "Ghost of Tsushima", "Assassin's Creed Valhalla"],
};

async function searchOneGame(title: string): Promise<any | null> {
  try {
    const url =
      `${BASE}/v1.1/Games/ByGameName` +
      `?apikey=${API_KEY}` +
      `&name=${encodeURIComponent(title)}` +
      `&fields=overview` +
      `&include=boxart`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const games: any[] = json?.data?.games ?? [];
    if (!games.length) return null;

    const match =
      games.find((g: any) => g.game_title.toLowerCase() === title.toLowerCase()) ??
      games.find((g: any) => g.game_title.toLowerCase().includes(title.toLowerCase().split(":")[0].trim())) ??
      games[0];

    const boxartData: Record<string, any[]> = json?.include?.boxart?.data ?? {};
    const baseUrls = json?.include?.boxart?.base_url ?? {};
    const largeBase: string = baseUrls.large ?? baseUrls.original ?? "";

    const imgs: any[] = boxartData[String(match.id)] ?? [];
    const cover =
      imgs.find((i: any) => i.type === "boxart" && i.side === "front") ??
      imgs.find((i: any) => i.type === "boxart") ??
      imgs[0];

    if (!cover?.filename || !largeBase) return null;

    // Filter out obviously bad covers (too old / wrong game)
    const releaseYear = match.release_date ? parseInt(match.release_date) : 0;
    if (releaseYear > 0 && releaseYear < 2000) return null;

    return {
      id: match.id,
      title: match.game_title,
      coverUrl: `${largeBase}${cover.filename}`,
      overview: match.overview?.slice(0, 180) ?? "",
    };
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const profile = new URL(req.url).searchParams.get("profile") ?? "floki";

  try {
    const userGames = await prisma.gameEntry.findMany({ where: { profile } });

    // ── Must-Play ─────────────────────────────────────────────────────────
    const featuredResults = await Promise.all(MUST_PLAY_TITLES.map(searchOneGame));
    const featured = featuredResults.filter(Boolean).slice(0, 12);

    // ── Personalized ──────────────────────────────────────────────────────
    let personalized: any[] = [];

    if (userGames.length > 0) {
      // Extract genres from user library
      const genreStr = userGames.map((g: any) => g.genres).filter(Boolean).join(",");
      const allGenres = genreStr
        .replace(/[\[\]"]/g, "")
        .split(",")
        .map((s: string) => s.trim())
        .filter(Boolean);

      // Count frequency
      const counts: Record<string, number> = {};
      allGenres.forEach((g: string) => { counts[g] = (counts[g] || 0) + 1; });

      // Get top 2 genres that have curated recommendations
      const topGenres = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .map(([g]) => g)
        .filter(g => Object.keys(GENRE_RECOMMENDATIONS).some(k => g.toLowerCase().includes(k.toLowerCase())))
        .slice(0, 2);

      if (topGenres.length > 0) {
        // Get curated titles for those genres, avoid titles already in must-play
        const titlesToFetch = topGenres
          .flatMap(genre => {
            const key = Object.keys(GENRE_RECOMMENDATIONS).find(k =>
              genre.toLowerCase().includes(k.toLowerCase())
            );
            return key ? GENRE_RECOMMENDATIONS[key] : [];
          })
          .filter(t => !MUST_PLAY_TITLES.includes(t))
          .slice(0, 8);

        const results = await Promise.all(titlesToFetch.map(searchOneGame));
        personalized = results.filter(Boolean);
      }
    }

    return NextResponse.json({ featured, personalized });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
