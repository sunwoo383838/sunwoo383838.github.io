# Sunwoo Lim — Portfolio & Technical Blog

Astro로 만든 연구 포트폴리오 + 기술 블로그입니다.
글·연구·논문은 모두 **마크다운/YAML 파일을 추가하는 것만으로** 사이트에 반영됩니다.

- 홈: 연구 캐러셀(최신순 자동 전환) · Papers · Blog · Research interests · Contact
- 블로그 메인: `/blog/` — 최신 글 대표 카드 + 전체 글 카드 그리드 + 태그 검색
- 글: `/blog/<글>/` (목차·코드 하이라이트·수식), 태그별 페이지 `/blog/tags/<태그>/`
- 연구 상세: `/research/<연구>/`
- 프로젝트: `/projects/` — 전체 프로젝트 카드 그리드 및 `/projects/<프로젝트>/` 상세 페이지
- RSS: `/rss.xml`, 사이트맵: `/sitemap-index.xml`

---

## 1. 시작하기

**필요한 것:** Node.js **22.23.4 이상** (`node -v`로 확인)

```bash
npm install        # 처음 한 번
npm run dev        # 개발 서버 → http://localhost:4321
npm run build      # 배포용 빌드 → dist/
npm run preview    # 빌드 결과 미리보기
```

`npm run dev` 중에는 파일을 저장하면 브라우저가 바로 갱신됩니다.
개발 서버에서는 `draft: true`인 글도 보이고, 빌드 결과에는 빠집니다.

---

## 2. 폴더 구조

```
src/
├─ site.config.ts          ← 이름, 소개 문구, 링크, 키워드, 관심 분야 등 (가장 자주 고칠 파일)
├─ content.config.ts       ← 글/연구/논문의 형식(필드) 정의
├─ content/
│  ├─ blog/                ← 블로그 글 (.md / .mdx)
│  │  ├─ _template.md      ← 새 글 템플릿 (밑줄로 시작하는 파일은 무시됨)
│  │  ├─ quorum-intersection.md, oprf-nullifiers.md, …   ← 샘플 글 (아래 "샘플 글" 참고)
│  │  └─ group-boundaries/ ← 폴더형 글 예시 (index.md + cover.png)
│  ├─ research/            ← 연구 카드 (.md) — 홈 캐러셀 + 상세 페이지
│  │  └─ _template.md
│  └─ papers.yaml          ← Papers 목록
├─ components/             ← 화면 구성 요소
├─ layouts/                ← 공통 레이아웃 (BaseLayout, PostLayout)
├─ pages/                  ← 주소(라우트)
└─ styles/global.css       ← 색상·글꼴 등 디자인 토큰
public/                    ← 그대로 복사되는 파일 (favicon, cv.pdf 등)
```

---

## 3. 블로그 글 쓰기

1. `src/content/blog/_template.md`를 복사해 새 이름으로 저장합니다.
   파일 이름이 주소가 됩니다: `quorum-intersection.md` → `/blog/quorum-intersection/`
   (영문 소문자와 `-`만 쓰는 것을 권장)
2. 맨 위 머리말(frontmatter)을 채웁니다.

```yaml
---
title: "Where does n > 3f come from?"
description: "카드와 RSS에 보이는 한 줄 요약"
pubDate: 2026-11-16
updatedDate: 2026-11-20      # 선택
tags: ["consensus", "hotstuff"]  # 자유롭게 (소문자로 자동 통일)
cover: ./cover.png           # 선택: 글 파일 옆에 둔 이미지
illustration: nodes          # 선택: cover가 없을 때 쓸 그림 (nodes | lock | groups | rings)
featured: true               # 선택: 홈 Blog 섹션의 큰 카드
draft: false                 # true면 빌드에서 제외
---
```

3. 본문은 일반 마크다운으로 씁니다. `##`, `###` 제목은 넓은 화면에서 오른쪽 목차로 자동 표시됩니다.

| 기능 | 쓰는 법 |
| --- | --- |
| 코드 | ` ```go ` … ` ``` ` (언어 이름을 적으면 하이라이트) |
| 수식 | 인라인 `$n > 3f$`, 블록 `$$ ... $$` (KaTeX) |
| 이미지 | 글 옆에 이미지를 두고 `![설명](./figure.png)` |
| 인용/메모 | `> 문장` |

**이미지를 쓸 때는** 글을 폴더로 만드는 방식이 편합니다.

```
src/content/blog/my-post/index.md
src/content/blog/my-post/cover.png
src/content/blog/my-post/figure-1.png
```
→ 주소는 `/blog/my-post/`

### 태그와 검색

- 태그는 정해진 목록 없이 **자유롭게** 적으면 됩니다. 대문자·공백은 자동으로 소문자·`-`로 바뀝니다
  (`"View Change"` → `view-change`).
- 글에 쓰인 태그마다 `/blog/tags/<태그>/` 페이지가 자동으로 생기고, 글 상세 페이지의 태그를 누르면 그 페이지로 갑니다.
- 홈 Blog 섹션과 블로그 메인의 검색창은 **태그 이름의 일부**로 글을 걸러 냅니다 (`hot` → `#hotstuff`).
  `/blog/?tag=hotstuff`처럼 주소로 검색어를 넘길 수도 있습니다.

### 카드 그림 (cover / illustration)

글 카드와 대표 카드의 그림은 다음 순서로 정해집니다.

1. 머리말에 `cover: ./cover.png`가 있으면 그 이미지 (빌드할 때 자동으로 최적화)
2. 없으면 머리말의 `illustration` 값
3. 그것도 없으면 **태그로 자동 선택** — `src/site.config.ts`의 `BLOG.illustrationByTag`에서
   글의 태그와 처음 겹치는 그림을 씁니다. 기본 설정:
   - `nodes` (합의 노드): consensus, bft, bft-smr, dag-bft, hotstuff, jolteon, quorum, view-change, wan …
   - `lock` (암호): crypto, zk, oprf, e-voting, threshold, dkg …
   - `groups` (에이전트 그룹): agents, multi-agent, llm-os, agentic-rag, langgraph, context-engineering …
4. 어디에도 해당하지 않으면 `rings`

새 분야의 태그를 쓰기 시작했다면 `illustrationByTag` 목록에 태그를 추가하면 됩니다.

### 대표 글

`featured: true`인 글 중 가장 최신 글이 홈 Blog 섹션과 블로그 메인 맨 위의 큰 카드로 올라갑니다.
`featured`를 아무 글에도 쓰지 않으면 가장 최신 글이 자동으로 대표 글이 됩니다.

### 샘플 글

`src/content/blog/`의 아래 글들은 화면 구성을 보여 주기 위한 **샘플**입니다. 본문 첫 줄에 "Sample post"라고 적혀 있으니,
실제 글을 올리면서 지우거나 내용을 바꿔 주세요.

- `quorum-intersection.md` (수식·코드·표 예시 포함)
- `group-boundaries/` (cover 이미지 예시)
- `oprf-nullifiers.md`, `hotstuff-view-change.md`, `jolteon-vs-hotstuff.md`, `langgraph-checkpointers.md`

**MDX**(`.mdx`)도 쓸 수 있습니다. 글 안에서 Astro 컴포넌트를 불러와야 할 때만 사용하세요.

---

## 4. 연구 및 프로젝트 카드 추가·수정

`src/content/research/_template.md`를 복사해 새 파일을 만듭니다.

```yaml
---
category: research            # research: 홈 캐러셀, project: /projects/ 목록
title: "Asking Across Group Boundaries"
subtitle: "Request Mediation and Information Selection in LLM Multi-Agent Systems"
summary: "카드에 보이는 2~3문장 설명"
date: 2026-10-01              # 최신순 정렬 기준 → 가장 최근 것이 맨 앞 + "Latest" 배지
status: "AAMAS 2027 · Under review"   # 파란 배지
tag: "Multi-Agent"            # 회색 배지 (선택)
stack: "Rust · Go · ..."      # 기술 스택 한 줄 (선택)
visual: groups                # groups | dag | bars | forecast | merge | rings
image: ./figure.png           # 선택: 그림 대신 이미지
links:                        # 비워 두면 버튼이 숨겨짐
  paper: ""
  code: "https://github.com/..."
  pr: ""
  website: ""
draft: false
---

여기 본문은 category에 따라 /research/<파일이름>/ 또는 /projects/<파일이름>/ 상세 페이지에 표시됩니다.
```

- 순서는 `date` 기준 최신순이며, 맨 앞 카드에 "Latest" 배지가 자동으로 붙습니다.
- 자동 전환 간격은 `site.config.ts`의 `carouselInterval`(ms)로 바꿉니다. `0`이면 자동 전환을 끕니다.
- 마우스를 올리거나 키보드로 포커스하면 멈추고, ←/→ 키·스와이프로도 넘길 수 있습니다.

---

## 5. Papers 목록

`src/content/papers.yaml`에 항목을 추가합니다. `order`가 작을수록 위에 표시됩니다.

```yaml
- id: my-paper-2027            # 고유 id (영문)
  title: "Paper title"
  venue: "Conference 2027"
  authors: ["Sunwoo Lim", "Co Author"]   # site.config.ts의 name과 같은 이름은 굵게 표시
  order: 1
  highlight: true              # venue를 파란색으로
  links:
    pdf: "/papers/my-paper.pdf"   # public/papers/my-paper.pdf 에 파일을 두면 됨
    code: ""
    doi: ""
```

> 현재 `Mysticeti Vote`의 제목·공저자와 `Hotstuff1`의 venue 표기는 임시 값입니다. 확정되면 바꿔 주세요.

---

## 6. 문구·링크 바꾸기

대부분 `src/site.config.ts` 한 파일에서 바꿉니다.

- `links.email`, `links.scholar`, `links.cv` — 비워 두면 해당 버튼이 자동으로 숨겨집니다.
  CV는 `public/cv.pdf`에 파일을 두고 `cv: "/cv.pdf"`로 적으면 됩니다.
- `hero` — 첫 화면 제목·소개·위쪽 알림 배지(`badge: null`이면 숨김)
- `keywords` — 흐르는 키워드 띠
- `BLOG` — 블로그 메인 제목·소개 문구, 태그별 카드 그림 규칙
- `interests` — Research interests 문장(`{단어}`는 파란색 강조)과 세 분야 설명, 벤 다이어그램 가운데 문구
- `contact` — 맨 아래 큰 문구

**색상**은 `src/styles/global.css` 맨 위 `--accent` 계열을 바꾸면 전체에 적용됩니다.

---

## 7. 배포

### GitHub Pages (설정 포함)

`.github/workflows/deploy.yml`이 들어 있어 `main` 브랜치에 push하면 자동 배포됩니다.

1. GitHub에 저장소를 만들고 이 폴더를 push합니다.
2. 저장소 **Settings → Pages → Build and deployment → Source**를 **GitHub Actions**로 바꿉니다.
3. 저장소 이름에 따라 `astro.config.mjs`를 맞춥니다.
   - 저장소 이름이 `sunwoo383838.github.io` (사용자 사이트) → 그대로 두면 됩니다.
     주소: `https://sunwoo383838.github.io/`
   - 다른 이름(예: `portfolio`) → `base: "/portfolio"`로 바꿉니다.
     주소: `https://sunwoo383838.github.io/portfolio/`
4. 개인 도메인을 쓰면 `site`를 그 주소로 바꾸고 `public/CNAME` 파일에 도메인을 적습니다.

### Vercel / Netlify / Cloudflare Pages

저장소를 연결하고 아래처럼 설정하면 됩니다.
- Build command: `npm run build`
- Output directory: `dist`
- Node.js 버전: 22.23.4 이상

이때는 `astro.config.mjs`의 `site`를 실제 주소로 바꿔 주세요 (RSS·사이트맵·공유 미리보기에 쓰입니다).

---

## 8. 자주 묻는 것

- **글을 추가했는데 안 보여요** → `draft: true`인지, 파일 이름이 `_`로 시작하지 않는지 확인하세요.
  개발 서버에서 형식 오류가 나면 터미널에 어느 필드가 잘못됐는지 표시됩니다.
- **한국어로 써도 되나요?** → 네. 영문은 Geist, 한글은 Noto Sans KR로 표시됩니다.
- **글 주소를 바꾸고 싶어요** → 파일(또는 폴더) 이름을 바꾸면 됩니다.
- **Astro 버전 업데이트** → `npx @astrojs/upgrade`
