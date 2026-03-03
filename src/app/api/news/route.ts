import { NextResponse } from "next/server";

interface NewsItem {
  title: string;
  url: string;
  image: string | null;
  source: string;
  publishedAt: string;
  description: string;
}

const FEEDS = [
  { url: "https://feeds.feedburner.com/ign/games-all", name: "IGN" },
  { url: "https://www.eurogamer.net/?format=rss",      name: "Eurogamer" },
  { url: "https://kotaku.com/rss",                      name: "Kotaku" },
];

// Browser-like headers so RSS feeds don't block the server request
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/122.0.0.0 Safari/537.36",
  "Accept": "application/rss+xml, application/xml, text/xml, */*",
  "Accept-Language": "en-US,en;q=0.9",
  "Cache-Control": "no-cache",
};

function extractCDATA(xml: string, tag: string): string {
  const patterns = [
    new RegExp(`<${tag}[^>]*><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, "i"),
    new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i"),
  ];
  for (const re of patterns) {
    const m = xml.match(re);
    if (m?.[1]?.trim()) return m[1].trim();
  }
  return "";
}

function extractImage(block: string): string | null {
  return (
    block.match(/<media:content[^>]+url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] ??
    block.match(/<media:thumbnail[^>]+url="([^"]+)"/i)?.[1] ??
    block.match(/<enclosure[^>]+url="([^"]+\.(?:jpg|jpeg|png|webp)[^"]*)"/i)?.[1] ??
    block.match(/https?:\/\/[^"'\s]+\.(?:jpg|jpeg|png|webp)[^"'\s]*/i)?.[0] ??
    null
  );
}

function parseRSS(xml: string, sourceName: string): NewsItem[] {
  const items = xml.match(/<item[\s\S]*?<\/item>/gi) ?? [];
  return items.slice(0, 5).map(block => {
    const title = extractCDATA(block, "title")
      .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");

    // <link> in RSS is tricky — try multiple patterns
    const url =
      block.match(/<link>([^<]+)<\/link>/i)?.[1]?.trim() ??
      block.match(/<link\s*\/?>[\s\S]*?<([^>]+)>/i)?.[1] ??
      extractCDATA(block, "guid") ??
      "";

    const desc = extractCDATA(block, "description")
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'")
      .trim().slice(0, 200);

    const pubDate = extractCDATA(block, "pubDate");
    const image = extractImage(block);

    return { title, url, image, source: sourceName, publishedAt: pubDate, description: desc };
  }).filter(i => i.title && i.url);
}

async function fetchFeed(feedUrl: string, sourceName: string): Promise<NewsItem[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(feedUrl, { headers: HEADERS, signal: controller.signal });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const text = await res.text();
    return parseRSS(text, sourceName);
  } finally {
    clearTimeout(timeout);
  }
}

export async function GET() {
  const results = await Promise.allSettled(FEEDS.map(f => fetchFeed(f.url, f.name)));

  const news: NewsItem[] = results
    .flatMap(r => r.status === "fulfilled" ? r.value : [])
    .filter(i => i.title && i.url)
    .sort(() => Math.random() - 0.5)
    .slice(0, 12);

  // Log failures for debugging
  results.forEach((r, i) => {
    if (r.status === "rejected") console.error(`[news] ${FEEDS[i].name} failed:`, r.reason);
  });

  return NextResponse.json({ news, count: news.length });
}
