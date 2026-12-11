import { ScrollReset } from "@/components/scroll-reset";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import { siteConfig } from "@/lib/config";

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#0b0e12" };

const title = "UnwokeThoughts | Independent News & Political Commentary";
const description = "Independent news and political commentary from UnwokeThoughts. Unfiltered takes on the stories shaping America, with new videos and updates on every platform.";

// Search Console / Bing verification codes (optional). Set GOOGLE_SITE_VERIFICATION
// and/or BING_SITE_VERIFICATION in Vercel; when unset nothing is added to the page.
const verification = {
  ...(process.env.GOOGLE_SITE_VERIFICATION ? { google: process.env.GOOGLE_SITE_VERIFICATION } : {}),
  ...(process.env.BING_SITE_VERIFICATION ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } } : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title,
  description,
  keywords: ["UnwokeThoughts", "independent news", "political commentary", "unfiltered commentary", "American politics", "news commentary", "political videos"],
  alternates: { canonical: "/" },
  applicationName: "UnwokeThoughts",
  authors: [{ name: siteConfig.name, url: siteConfig.url }],
  creator: siteConfig.name,
  publisher: siteConfig.name,
  category: "news",
  openGraph: {
    title: "UnwokeThoughts — Independent News. Unfiltered Commentary.",
    description: "The news. The context. The conversation. Independent political commentary and the latest videos from UnwokeThoughts.",
    url: "/", siteName: "UnwokeThoughts", type: "website", locale: "en_US",
    images: [{ url: "/og-image.png", width: 1200, height: 630, alt: "UnwokeThoughts — Independent news and unfiltered commentary" }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@unwokethoughts",
    creator: "@unwokethoughts",
    title: "UnwokeThoughts — Independent News & Political Commentary",
    description: "Independent news. Unfiltered commentary. The stories shaping America.",
    images: [{ url: "/og-image.png", alt: "UnwokeThoughts — Independent news and unfiltered commentary" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
  ...(Object.keys(verification).length ? { verification } : {}),
  icons: { icon: [{ url: "/favicon.ico", sizes: "any" }, { url: "/icon.png", type: "image/png", sizes: "512x512" }], shortcut: "/favicon.ico", apple: "/apple-icon.png" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><ScrollReset />{children}</body></html>;
}
