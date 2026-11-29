// 콘텐츠 컬렉션 정의.
// - blog:     src/content/blog/*.md(x)      → 블로그 글
// - research: src/content/research/*.md(x)  → 홈 화면 연구 캐러셀 + 연구 상세 페이지
// - papers:   src/content/papers.yaml       → 홈 화면 Papers 목록
// 이름이 "_"로 시작하는 파일(예: _template.md)은 무시됩니다.
import { defineCollection } from "astro:content";
import { glob, file } from "astro/loaders";
import { z } from "astro/zod";

const blog = defineCollection({
  loader: glob({ base: "./src/content/blog", pattern: "**/[^_]*.{md,mdx}" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      pubDate: z.coerce.date(),
      updatedDate: z.coerce.date().optional(),
      // 자유롭게 적는 태그. 소문자로 통일됩니다. 예: ["consensus", "hotstuff"]
      tags: z
        .array(z.string())
        .default([])
        .transform((ts) => [...new Set(ts.map((t) => t.trim().toLowerCase().replace(/\s+/g, "-")).filter(Boolean))]),
      // 카드 그림 직접 지정 (cover가 없을 때만 사용). 비우면 태그로 자동 선택
      illustration: z.enum(["nodes", "lock", "groups", "rings"]).optional(),
      cover: image().optional(),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    }),
});

const research = defineCollection({
  loader: glob({ base: "./src/content/research", pattern: "**/[^_]*.{md,mdx}" }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      category: z.enum(["research", "project"]).default("research"),
      summary: z.string(), // 캐러셀 카드에 보이는 2~3줄 설명
      period: z.string().optional(), // 프로젝트 수행 기간 표기 (날짜 정밀도와 별개)
      date: z.coerce.date(), // 최신순 정렬 기준 (가장 최근이 맨 앞 + "Latest" 배지)
      status: z.string(), // 강조 배지 문구 (예: "AAMAS 2027 · Under review")
      tag: z.string().optional(), // 보조 배지 문구 (예: "Multi-Agent")
      stack: z.string().optional(), // 기술 스택 한 줄
      visual: z.enum(["groups", "dag", "bars", "forecast", "merge", "rings"]).default("rings"),
      image: image().optional(), // 지정하면 visual 대신 이 이미지를 보여 줍니다
      links: z
        .object({
          paper: z.string().optional(),
          code: z.string().optional(),
          pr: z.string().optional(),
          website: z.string().optional(),
        })
        .default({}),
      draft: z.boolean().default(false),
    }),
});

const papers = defineCollection({
  loader: file("./src/content/papers.yaml"),
  schema: z.object({
    title: z.string(),
    venue: z.string(), // 예: "AAMAS 2027 · Under review"
    authors: z.array(z.string()),
    order: z.number().default(0), // 작을수록 위
    highlight: z.boolean().default(false), // venue를 강조색으로
    links: z
      .object({
        pdf: z.string().optional(),
        code: z.string().optional(),
        doi: z.string().optional(),
      })
      .default({}),
  }),
});

export const collections = { blog, research, papers };
