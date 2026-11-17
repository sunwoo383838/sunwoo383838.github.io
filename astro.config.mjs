// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import { unified } from "@astrojs/markdown-remark";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";

// https://docs.astro.build/en/reference/configuration-reference/
export default defineConfig({
  // 배포 주소. GitHub Pages 사용자 사이트라면 https://<아이디>.github.io
  site: "https://sunwoo383838.github.io",
  // 저장소 이름으로 배포(https://<아이디>.github.io/<저장소>/)할 때만 "/<저장소>"로 바꾸세요.
  base: "/",
  integrations: [mdx(), sitemap()],
  markdown: {
    // 수식($...$, $$...$$)을 KaTeX로 렌더링하기 위해 unified(remark/rehype) 처리기를 씁니다.
    processor: unified({ remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] }),
    shikiConfig: { theme: "github-light", wrap: false },
  },
});
