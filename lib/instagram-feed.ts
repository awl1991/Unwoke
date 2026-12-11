import "server-only";

export type InstagramPost = {
  id: string;
  caption: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  imageUrl: string;
  permalink: string;
  timestamp: string;
};

type RawMedia = {
  id?: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
};

const env = (name: string) => process.env[name]?.trim() || "";

/** Latest public Instagram posts (newest first). Returns [] when not configured or on error. */
export async function getInstagramPosts(limit = 6): Promise<InstagramPost[]> {
  const id = env("INSTAGRAM_USER_ID");
  const token = env("INSTAGRAM_ACCESS_TOKEN") || env("FACEBOOK_ACCESS_TOKEN");
  if (!id || !token) return [];
  try {
    const fields = "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp";
    const res = await fetch(
      `https://graph.facebook.com/v21.0/${encodeURIComponent(id)}/media?fields=${fields}&limit=${limit}&access_token=${encodeURIComponent(token)}`,
      { next: { revalidate: 900 }, signal: AbortSignal.timeout(8000) },
    );
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = (await res.json()) as { data?: RawMedia[] };
    return (data.data ?? [])
      .map((item): InstagramPost | null => {
        const type = item.media_type === "VIDEO" || item.media_type === "CAROUSEL_ALBUM" ? item.media_type : "IMAGE";
        const imageUrl = type === "VIDEO" ? item.thumbnail_url || item.media_url : item.media_url;
        if (!item.id || !imageUrl || !item.permalink) return null;
        return {
          id: item.id,
          caption: (item.caption ?? "").replace(/\s+/g, " ").trim(),
          mediaType: type,
          imageUrl,
          permalink: item.permalink,
          timestamp: item.timestamp ?? "",
        };
      })
      .filter((post): post is InstagramPost => post !== null)
      .slice(0, limit);
  } catch (error) {
    const msg = error instanceof Error ? error.message : "Unknown error";
    console.warn(`Instagram feed unavailable (${msg.replace(/(key|access_token)=[^&\s]+/g, "$1=[REDACTED]")})`);
    return [];
  }
}
