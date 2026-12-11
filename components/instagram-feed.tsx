import { ArrowUpRight } from "lucide-react";
import { SectionEyebrow } from "@/components/section-eyebrow";
import { InstagramGrid, type InstagramGridPost } from "@/components/instagram-grid";
import { siteConfig } from "@/lib/config";
import { getInstagramPosts } from "@/lib/instagram-feed";

const instagramUrl = siteConfig.socials.find((social) => social.id === "instagram")?.url ?? "https://www.instagram.com/";

function dateLabel(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "America/Chicago" }).format(date);
}

export async function InstagramFeed() {
  const posts = await getInstagramPosts(6);
  if (!posts.length) return null;
  const gridPosts: InstagramGridPost[] = posts.map((post) => ({
    id: post.id,
    caption: post.caption,
    mediaType: post.mediaType,
    imageUrl: post.imageUrl,
    permalink: post.permalink,
    dateLabel: dateLabel(post.timestamp),
  }));

  return <section id="news" className="news-section" aria-labelledby="news-title">
    <div className="container">
      <SectionEyebrow index="02">FROM INSTAGRAM</SectionEyebrow>
      <div className="section-heading-row news-heading-row">
        <h2 id="news-title">LATEST <em>NEWS.</em></h2>
        <a className="text-arrow-link" href={instagramUrl} target="_blank" rel="noopener noreferrer">Follow on Instagram <ArrowUpRight size={15}/></a>
      </div>
      <InstagramGrid posts={gridPosts} />
    </div>
  </section>;
}
