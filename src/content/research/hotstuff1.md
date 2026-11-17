---
title: "Hotstuff1"
subtitle: "Analysis of Single-Vote-Phase Commit in BFT Consensus"
summary: "Implemented in Go a PBFT variant whose second vote exchange goes through a collector, and compared it with Jolteon and 3-phase HotStuff on a 20-node geo-distributed WAN."
date: 2025-07-31
status: "2025.05–07"
tag: "Consensus"
stack: "Go · 20-node geo-distributed WAN · 4δ vs 3δ"
visual: bars
links:
  code: "https://github.com/sunwoo383838/hotstuff/tree/hotstuff1"
---

## Idea

Turning the second all-to-all vote exchange of PBFT into a collector round trades one extra message delay ($4\delta$ vs $3\delta$) for lower communication.

## Evaluation

Full Go implementation benchmarked against Jolteon and 3-phase HotStuff on a 20-node geo-distributed WAN, including leader-side verification overhead.
