"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Images, Play } from "lucide-react";

export type InstagramGridPost = {
  id: string;
  caption: string;
  mediaType: "IMAGE" | "VIDEO" | "CAROUSEL_ALBUM";
  imageUrl: string;
  permalink: string;
  dateLabel: string;
};

/** height / width guesses used until each image reports its real size. */
const DEFAULT_RATIO = { IMAGE: 1.25, CAROUSEL_ALBUM: 1.25, VIDEO: 1 } as const;
/** Instagram serves 1080px-wide media; used for width/height attributes so the browser can reserve space before load. */
const IMAGE_INTRINSIC_WIDTH = 1080;
/** A post whose height/width is at or below this counts as "short" (square-ish). */
const SHORT_RATIO = 1.1;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

type Metrics = { cols: number; colWidth: number; gap: number; extra: number };

/**
 * Assign posts to columns so the columns end as level as possible.
 * Brute-forces every assignment (at most 3^6 = 729), preferring equal post counts per column
 * unless another split is clearly more level (> 60px better). Ties: avoid stacking two short
 * posts in one column while taller posts exist, then keep newer posts nearer the left.
 * Inside a column the newer post comes first.
 */
export function balanceColumns(ratios: number[], cols: number, colWidth: number, gap: number, extra: number): number[][] {
  const n = ratios.length;
  if (!n) return [];
  cols = Math.max(1, Math.min(cols, n));
  const heights = ratios.map((ratio) => colWidth * ratio + extra);
  const isShort = ratios.map((ratio) => ratio <= SHORT_RATIO);
  const hasTall = isShort.some((short) => !short);

  type Result = { columns: number[][]; diff: number; shortPairs: number; countSpread: number; leftBias: number };
  const evaluate = (assign: number[]): Result => {
    const columns: number[][] = Array.from({ length: cols }, () => []);
    assign.forEach((c, i) => columns[c].push(i));
    const colHeights = columns.map((col) => col.reduce((sum, i) => sum + heights[i], 0) + Math.max(0, col.length - 1) * gap);
    const counts = columns.map((col) => col.length);
    let shortPairs = 0;
    if (hasTall) columns.forEach((col) => {
      const shorts = col.filter((i) => isShort[i]).length;
      if (shorts >= 2) shortPairs += shorts - 1;
    });
    return {
      columns,
      diff: Math.max(...colHeights) - Math.min(...colHeights),
      shortPairs,
      countSpread: Math.max(...counts) - Math.min(...counts),
      leftBias: assign.reduce((sum, c, i) => sum + c * i, 0),
    };
  };
  const better = (a: Result, b: Result | null) => {
    if (!b) return true;
    if (Math.abs(a.diff - b.diff) > 1) return a.diff < b.diff;
    if (a.shortPairs !== b.shortPairs) return a.shortPairs < b.shortPairs;
    if (a.countSpread !== b.countSpread) return a.countSpread < b.countSpread;
    return a.leftBias < b.leftBias;
  };

  let bestEqual: Result | null = null;
  let bestAny: Result | null = null;
  const assign = new Array<number>(n).fill(0);
  const total = Math.pow(cols, n);
  for (let mask = 0; mask < total; mask++) {
    let m = mask;
    for (let i = 0; i < n; i++) { assign[i] = m % cols; m = Math.floor(m / cols); }
    // Canonical column labels only (skip symmetric duplicates): each new column index appears in order.
    let next = 0;
    let canonical = true;
    for (let i = 0; i < n && canonical; i++) {
      if (assign[i] > next) canonical = false;
      else if (assign[i] === next) next++;
    }
    if (!canonical || next < cols) continue; // also skip layouts that leave a column empty
    const result = evaluate(assign.slice());
    if (better(result, bestAny)) bestAny = result;
    if (result.countSpread <= 1 && better(result, bestEqual)) bestEqual = result;
  }
  let best = bestEqual ?? bestAny;
  if (bestAny && best && bestAny.diff < best.diff - 60) best = bestAny;
  if (!best) return [ratios.map((_, i) => i)];
  return best.columns.map((col) => col.slice().sort((a, b) => a - b));
}

export function InstagramGrid({ posts }: { posts: InstagramGridPost[] }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const images = useRef(new Map<string, HTMLImageElement>());
  const [ratios, setRatios] = useState<Record<string, number>>({});
  const [metrics, setMetrics] = useState<Metrics | null>(null);

  const recordRatio = (id: string, img: HTMLImageElement | null) => {
    if (!img || !img.naturalWidth || !img.naturalHeight) return;
    const ratio = img.naturalHeight / img.naturalWidth;
    setRatios((prev) => (prev[id] && Math.abs(prev[id] - ratio) < 0.001 ? prev : { ...prev, [id]: ratio }));
  };

  // Cached images may already be complete before onLoad is attached.
  useIsomorphicLayoutEffect(() => {
    images.current.forEach((img, id) => { if (img.complete) recordRatio(id, img); });
  }, []);

  // Measure column width, gaps and the meta-row height; update on resize / breakpoint change.
  useIsomorphicLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid) return;
    const measure = () => {
      const cols = window.matchMedia("(max-width: 1024px)").matches ? 2 : 3;
      const phone = window.matchMedia("(max-width: 650px)").matches;
      const gap = phone ? 8 : cols === 2 ? 12 : 14;
      const width = grid.clientWidth;
      const usedCols = Math.max(1, Math.min(cols, posts.length));
      const colWidth = (width - gap * (usedCols - 1)) / usedCols;
      const tile = grid.querySelector<HTMLElement>(".news-tile");
      const media = tile?.querySelector<HTMLElement>(".news-media");
      let extra = phone ? 32 : 40;
      if (tile && media && media.offsetHeight > 0) extra = tile.offsetHeight - media.offsetHeight;
      setMetrics((prev) => prev && prev.cols === usedCols && Math.abs(prev.colWidth - colWidth) < 0.5 && prev.gap === gap && Math.abs(prev.extra - extra) < 0.5
        ? prev
        : { cols: usedCols, colWidth, gap, extra });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    const queries = [window.matchMedia("(max-width: 1024px)"), window.matchMedia("(max-width: 650px)")];
    queries.forEach((q) => q.addEventListener("change", measure));
    return () => {
      observer.disconnect();
      queries.forEach((q) => q.removeEventListener("change", measure));
    };
  }, [posts.length]);

  const columns = useMemo(() => {
    if (!metrics) return [];
    const ratiosList = posts.map((post) => ratios[post.id] ?? DEFAULT_RATIO[post.mediaType]);
    return balanceColumns(ratiosList, metrics.cols, metrics.colWidth, metrics.gap, metrics.extra);
  }, [metrics, posts, ratios]);

  const renderTile = (post: InstagramGridPost) => <a key={post.id} className="news-tile" href={post.permalink} target="_blank" rel="noopener noreferrer" aria-label={`${post.caption ? `Instagram post: ${post.caption.slice(0, 120)}` : "View Instagram post"}${post.dateLabel ? `. ${post.dateLabel}` : ""} View post`}>
    <span className="news-media">
      {/* eslint-disable-next-line @next/next/no-img-element -- Instagram CDN URLs expire and aren't in next/image remotePatterns */}
      <img
        ref={(img) => { if (img) images.current.set(post.id, img); else images.current.delete(post.id); }}
        src={post.imageUrl}
        alt={post.caption ? post.caption.slice(0, 200) : "Instagram post"}
        width={IMAGE_INTRINSIC_WIDTH}
        height={Math.round(IMAGE_INTRINSIC_WIDTH * DEFAULT_RATIO[post.mediaType])}
        loading="lazy"
        decoding="async"
        onLoad={(event) => recordRatio(post.id, event.currentTarget)}
      />
      {post.mediaType === "VIDEO" && <span className="news-badge" aria-hidden="true"><Play size={12} fill="currentColor"/></span>}
      {post.mediaType === "CAROUSEL_ALBUM" && <span className="news-badge" aria-hidden="true"><Images size={12}/></span>}
    </span>
    <span className="news-meta"><span>{post.dateLabel}</span>{" "}<span className="news-meta-link">View post <ArrowUpRight size={12}/></span></span>
  </a>;

  // Before measuring (server render + hydration) use plain CSS columns, which already
  // pick 3 or 2 columns from the viewport, so the first paint is close and hydration matches.
  return <div ref={gridRef} className="news-grid">
    {!metrics
      ? <div className="news-grid-flow">{posts.map((post) => renderTile(post))}</div>
      : <div className="news-grid-balanced">
        {columns.map((column, columnIndex) => <div key={columnIndex} className="news-col">
          {column.map((index) => renderTile(posts[index]))}
        </div>)}
      </div>}
  </div>;
}
