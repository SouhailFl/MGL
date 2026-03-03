import type { Metadata } from "next";
import "../styles/globals.css";
import Providers from "@/components/Providers";

export const metadata: Metadata = {
  title: "MyGamingList — Elite Game Tracker",
  description: "Private high-end game tracker for Floki & keitasu",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="cyberpunk">
      <body className="scanlines min-h-screen">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
