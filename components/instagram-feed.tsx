import { ArrowUpRight, Images, Play } from "lucide-react";
import { SectionEyebrow } from "@/components/section-eyebrow";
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

  return <section id="news" className="news-section" aria-labelledby="news-title">
    <div className="container">
      <SectionEyebrow index="02">FROM INSTAGRAM</SectionEyebrow>
      <div className="section-heading-row news-heading-row">
        <h2 id="news-title">LATEST <em>NEWS.</em></h2>
        <a className="text-arrow-link" href={instagramUrl} target="_blank" rel="noopener noreferrer">Follow on Instagram <ArrowUpRight size={15}/></a>
      </div>
      <div className="news-grid">
        {posts.map((post) => <a key={post.id} className="news-tile" href={post.permalink} target="_blank" rel="noopener noreferrer" aria-label={post.caption ? `Instagram post: ${post.caption.slice(0, 120)}` : "View Instagram post"}>
          <span className="news-media">
            {/* eslint-disable-next-line @next/next/no-img-element -- Instagram CDN URLs expire and aren't in next/image remotePatterns */}
            <img src={post.imageUrl} alt={post.caption ? post.caption.slice(0, 200) : "Instagram post"} loading="lazy" decoding="async" />
            {post.mediaType === "VIDEO" && <span className="news-badge" aria-hidden="true"><Play size={12} fill="currentColor"/></span>}
            {post.mediaType === "CAROUSEL_ALBUM" && <span className="news-badge" aria-hidden="true"><Images size={12}/></span>}
          </span>
          <span className="news-meta"><span>{dateLabel(post.timestamp)}</span><span className="news-meta-link">View post <ArrowUpRight size={12}/></span></span>
        </a>)}
      </div>
    </div>
  </section>;
}
