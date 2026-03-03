import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.thegamesdb.net";
const API_KEY = process.env.THEGAMESDB_API_KEY;

export async function GET(req: NextRequest) {
  const query = new URL(req.url).searchParams.get("query");
  if (!query) return NextResponse.json({ results: [] });

  if (!API_KEY || API_KEY === "PASTE_YOUR_API_KEY_HERE") {
    return NextResponse.json(
      { error: "TheGamesDB API key not configured. Add THEGAMESDB_API_KEY to .env" },
      { status: 500 }
    );
  }

  try {
    // 1. Search games by name, include boxart
    const searchUrl = new URL(`${BASE}/v1.1/Games/ByGameName`);
    searchUrl.searchParams.set("apikey", API_KEY);
    searchUrl.searchParams.set("name", query);
    searchUrl.searchParams.set("fields", "players,genres,overview,rating,platform");
    searchUrl.searchParams.set("include", "boxart,platform");

    const res = await fetch(searchUrl.toString());
    if (!res.ok) throw new Error(`TheGamesDB error: ${res.status}`);

    const json = await res.json();

    const games: any[] = json?.data?.games ?? [];
    const boxartData = json?.include?.boxart?.data ?? {};
    const baseUrls = json?.include?.boxart?.base_url ?? {};
    const thumbBase: string = baseUrls.thumb ?? baseUrls.medium ?? baseUrls.original ?? "";

    // 2. Resolve genre IDs → names from a second call (cached genres list)
    let genreMap: Record<number, string> = {};
    try {
      const genreRes = await fetch(`${BASE}/v1/Genres?apikey=${API_KEY}`);
      const genreJson = await genreRes.json();
      const rawGenres = genreJson?.data?.genres ?? {};
      genreMap = Object.fromEntries(
        Object.values(rawGenres).map((g: any) => [g.id, g.name])
      );
    } catch {
      // genres optional — don't crash if it fails
    }

    // 3. Normalise into the shape AddGameModal expects
    const results = games.slice(0, 10).map((game: any) => {
      // Find front boxart for this game
      const images: any[] = boxartData[game.id] ?? [];
      const frontBoxart = images.find((i) => i.type === "boxart" && i.side === "front")
        ?? images.find((i) => i.type === "boxart")
        ?? images[0];

      const coverUrl = frontBoxart && thumbBase
        ? `${thumbBase}${frontBoxart.filename}`
        : null;

      const genres = (game.genres ?? [])
        .map((id: number) => genreMap[id])
        .filter(Boolean);

      const releaseYear = game.release_date
        ? parseInt(game.release_date.split("-")[0])
        : null;

      return {
        id: game.id,
        name: game.game_title,
        cover: coverUrl ? { url: coverUrl } : null,
        coverLarge: frontBoxart && baseUrls.large
          ? `${baseUrls.large}${frontBoxart.filename}`
          : coverUrl,
        first_release_date: releaseYear,
        genres: genres.map((name: string) => ({ name })),
        rating: game.rating ?? null,
        summary: game.overview ?? null,
        developer: null, // would need a separate /v1/Developers call by ID
      };
    });

    return NextResponse.json({ results });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
