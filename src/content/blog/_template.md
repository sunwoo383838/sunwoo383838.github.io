---
title: "Post title"
description: "One sentence that appears on the blog card and in RSS."
pubDate: 2026-11-16
# updatedDate: 2026-11-20
tags: ["consensus", "hotstuff"]   # 자유롭게. 검색과 카드 그림 선택에 쓰입니다
# cover: ./cover.png       # 글 파일 옆에 둔 이미지 (선택, 없으면 태그로 그림 자동 선택)
# illustration: nodes      # 그림 직접 지정 (선택): nodes | lock | groups | rings
featured: false            # true = 홈 화면 Blog의 큰 카드
draft: true                # 공개할 때 false로
---

Intro paragraph. The title is rendered by the layout, so start the body without an H1.

## Section heading

Regular **Markdown** works: lists, links, tables, images.

```go
func quorum(n, f int) int { return 2*f + 1 }
```

Inline math $n > 3f$ and block math:

$$
|Q_1 \cap Q_2| \ge 2(n - f) - n = n - 2f > f
$$

> Blockquotes for notes or caveats.
