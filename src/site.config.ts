// 사이트 전체에서 쓰는 문구와 링크를 한곳에 모아 둔 파일입니다.
// 비워 둔 값("")은 화면에서 해당 버튼이 자동으로 숨겨집니다.

export const SITE = {
  name: "Sunwoo Lim",
  title: "Sunwoo Lim — Distributed Multi-Agent Systems",
  description:
    "Sunwoo Lim researches efficient, scalable and trustworthy distributed multi-agent systems: BFT consensus, LLM infrastructure and multi-agent communication.",
  lang: "en",

  links: {
    github: "https://github.com/sunwoo383838",
    email: "", // 예: "you@example.com"  (비우면 이메일 버튼이 숨겨집니다)
    scholar: "", // Google Scholar 주소
    cv: "", // 예: "/cv.pdf"  (public/cv.pdf에 파일을 두면 됩니다)
  },

  hero: {
    // 첫 화면 위의 알림 배지. 필요 없으면 badge: null
    badge: {
      label: "New",
      text: "Submitted to AAMAS 2027 — Asking Across Group Boundaries",
      href: "/research/asking-across-group-boundaries/",
    } as { label: string; text: string; href: string } | null,
    title: "Systems that agree, even when parts of them",
    highlight: "lie.",
    intro:
      "I'm Sunwoo Lim, a researcher working on BFT consensus protocols and large-scale heterogeneous multi-agent systems. I build them and measure them over real WANs.",
  },

  // 첫 화면 아래 흐르는 키워드 띠
  keywords: [
    "Distributed Consensus",
    "BFT-SMR",
    "DAG-BFT",
    "HotStuff-family View Change",
    "Threshold Cryptography",
    "Zero-Knowledge Proofs",
    "Coercion-Resistant E-Voting",
    "Agent Engineering",
    "LLM OS",
    "Multi-Agent Communication",
    "Context Engineering",
    "Agentic RAG",
    "Geo-distributed WAN Benchmarking",
  ],

  // 연구 캐러셀 자동 전환 간격(ms). 0이면 자동 전환 안 함
  carouselInterval: 6000,

  interests: {
    // {word}로 감싼 단어가 강조색으로 표시됩니다
    statement:
      "I study {efficient}, {scalable} and {trustworthy} distributed computing.",
    center: ["Distributed", "Multi-Agent Systems"],
    areas: [
      {
        name: "LLM Infra",
        description: "Open-weight model serving layers, context management, agent runtimes",
      },
      {
        name: "Multi-Agent Systems",
        description:
          "Communication between heterogeneous agent groups, group boundaries and request routing",
      },
      {
        name: "Distributed Computing · Consensus",
        description:
          "BFT and DAG-BFT consensus protocols, implemented and measured on geo-distributed WANs",
      },
    ],
  },

  contact: {
    heading: "Let’s talk about",
    highlight: "distributed systems.",
  },
};

export const BLOG = {
  title: "Technical",
  highlight: "Blog",
  intro:
    "Notes on distributed consensus, cryptography and agent systems — written while building and measuring them.",

  // cover 이미지가 없는 글의 카드 그림을 태그로 자동 선택합니다.
  // 글의 태그 중 아래 목록에 처음으로 걸리는 그림이 쓰이고, 하나도 없으면 "rings"가 쓰입니다.
  // 글 머리말에 illustration: nodes 처럼 직접 지정할 수도 있습니다.
  illustrationByTag: {
    nodes: ["consensus", "bft", "bft-smr", "dag-bft", "hotstuff", "jolteon", "quorum", "view-change", "wan", "distributed"],
    lock: ["crypto", "cryptography", "zk", "zero-knowledge", "oprf", "e-voting", "threshold", "dkg"],
    groups: ["agents", "multi-agent", "llm", "llm-os", "agentic-rag", "langgraph", "context-engineering", "rag"],
  } as Record<string, string[]>,
};
