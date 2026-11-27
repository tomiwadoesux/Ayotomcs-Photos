import { Analytics } from "@vercel/analytics/react";
import "./globals.css";

export const metadata = {
  // Resolves the relative OG/Twitter image paths on /p/[slug] into the
  // absolute URLs social crawlers need.
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://photos.ayotomcs.me",
  ),
  title: "Photos | Ayotomcs",
  description: "Ayotomiwa's Photos",
  openGraph: {
    images: "/opengraph.png",
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
