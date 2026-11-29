import { BLOG } from "./site.config";
import { getCollection, type CollectionEntry } from "astro:content";

/** base 경로("/repo/" 등)를 붙인 내부 링크를 만듭니다. 외부 링크는 그대로 둡니다. */
export function url(path: string): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function formatDate(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}

/** 대략적인 읽기 시간(분) */
export function readingTime(body: string | undefined): number {
  if (!body) return 1;
  const text = body.replace(/```[\s\S]*?```/g, " ").replace(/<[^>]+>/g, " ");
  const words = text.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

/** 공개된 글(draft 제외)을 최신순으로 */
export async function getPosts(): Promise<CollectionEntry<"blog">[]> {
  const posts = await getCollection("blog", ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

export async function getPortfolio(): Promise<CollectionEntry<"research">[]> {
  const items = await getCollection("research", ({ data }) => import.meta.env.DEV || !data.draft);
  return items.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getResearch() {
  return (await getPortfolio()).filter((item) => item.data.category === "research");
}

export async function getProjects() {
  return (await getPortfolio()).filter((item) => item.data.category === "project");
}

export type Illustration = "nodes" | "lock" | "groups" | "rings";

/** cover가 없는 글의 카드 그림: 머리말 illustration → 태그 매핑 → 기본값 순서 */
export function illustrationFor(post: CollectionEntry<"blog">): Illustration {
  if (post.data.illustration) return post.data.illustration;
  for (const tag of post.data.tags) {
    for (const [kind, tags] of Object.entries(BLOG.illustrationByTag)) {
      if (tags.includes(tag)) return kind as Illustration;
    }
  }
  return "rings";
}

/** 홈/블로그 메인에서 크게 보여 줄 글: featured: true 중 최신, 없으면 가장 최신 글 */
export function pickFeatured(posts: CollectionEntry<"blog">[]) {
  return posts.find((p) => p.data.featured) ?? posts[0];
}
