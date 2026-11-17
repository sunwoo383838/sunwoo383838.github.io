import rss from "@astrojs/rss";
import { SITE } from "../site.config";
import { getPosts } from "../utils";

export async function GET(context) {
  const posts = await getPosts();
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return rss({
    title: `${SITE.name} — Blog`,
    description: SITE.description,
    site: context.site,
    items: posts.map((post) => ({
      title: post.data.title,
      description: post.data.description,
      pubDate: post.data.pubDate,
      categories: post.data.tags,
      link: `${base}/blog/${post.id}/`,
    })),
  });
}
