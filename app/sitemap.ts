import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/config";
export default function sitemap(): MetadataRoute.Sitemap {
  // Use the same canonical (www) address as the page's <link rel="canonical">.
  return [{ url: `${siteConfig.url}/`, changeFrequency: "daily", priority: 1 }];
}
