/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "cdn.cloudflare.steamstatic.com" },
      { protocol: "https", hostname: "cdn.thegamesdb.net" },
      { protocol: "https", hostname: "cdn.thegamsdb.net" },
      { protocol: "https", hostname: "images.igdb.com" },
      { protocol: "https", hostname: "i.imgur.com" },
      { protocol: "https", hostname: "**" },
    ],
  },
};

module.exports = nextConfig;
