import { NextRequest, NextResponse } from "next/server";

const BASE = "https://api.thegamesdb.net";
const API_KEY = process.env.THEGAMESDB_API_KEY!;

export async function GET(req: NextRequest) {
  const query = new URL(req.url).searchParams.get("query");
  if (!query) return NextResponse.json({ images: [] });
  if (!API_KEY) return NextResponse.json({ error: "Missing THEGAMESDB_API_KEY in .env" }, { status: 500 });

  try {
    // ── Step 1: Search by name, request boxart in the same call ──────────────
    const searchUrl =
      `${BASE}/v1.1/Games/ByGameName` +
      `?apikey=${API_KEY}` +
      `&name=${encodeURIComponent(query)}` +
      `&fields=overview` +
      `&include=boxart`;

    const searchRes = await fetch(searchUrl);
    if (!searchRes.ok) throw new Error(`ByGameName ${searchRes.status}: ${await searchRes.text()}`);
    const searchJson = await searchRes.json();

    const games: any[] = (searchJson?.data?.games ?? []).slice(0, 6);
    if (!games.length) return NextResponse.json({ images: [] });

    // ── Step 2: Pull fanart/screenshots from Games/Images ────────────────────
    const ids = games.map((g: any) => g.id).join(",");
    const imgUrl = `${BASE}/v1/Games/Images?apikey=${API_KEY}&games_id=${ids}`;
    const imgRes = await fetch(imgUrl);
    if (!imgRes.ok) throw new Error(`Games/Images ${imgRes.status}`);
    const imgJson = await imgRes.json();

    // base_url object: { original, small, thumb, medium, large, cropped_center_thumb }
    const baseUrl: string =
      imgJson?.data?.base_url?.original ??
      imgJson?.data?.base_url?.large ??
      "https://cdn.thegamesdb.net/images/original/";

    // images object is keyed by game ID (as string)
    const rawImages: Record<string, any[]> = imgJson?.data?.images ?? {};

    const images: { url: string; type: string; gameTitle: string }[] = [];

    games.forEach((game: any) => {
      const key = String(game.id);
      const gameImgs: any[] = rawImages[key] ?? [];

      gameImgs
        .filter((img: any) => img.filename && ["fanart", "screenshot", "banner"].includes(img.type))
        .forEach((img: any) => {
          images.push({
            url: `${baseUrl}${img.filename}`,
            type: img.type,
            gameTitle: game.game_title,
          });
        });
    });

    // ── Fallback: also include boxart covers from the search response ────────
    if (images.length < 6) {
      const boxartBase: string =
        searchJson?.include?.boxart?.base_url?.large ??
        searchJson?.include?.boxart?.base_url?.original ?? "";
      const boxartData: Record<string, any[]> = searchJson?.include?.boxart?.data ?? {};

      games.forEach((game: any) => {
        const key = String(game.id);
        const covers: any[] = boxartData[key] ?? [];
        covers
          .filter((c: any) => c.filename && c.type === "fanart")
          .forEach((c: any) => {
            images.push({ url: `${boxartBase}${c.filename}`, type: "fanart", gameTitle: game.game_title });
          });
      });
    }

    return NextResponse.json({ images: images.slice(0, 24) });

  } catch (e: any) {
    console.error("[wallpapers]", e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
