---
title: "Where does n > 3f come from? Re-deriving quorum intersection"
description: "Starting from the requirement that any two quorums share at least one honest node, we retrace why 3f+1 is the lower bound."
pubDate: 2026-11-08
tags: ["consensus", "quorum", "bft-smr"]
featured: true
---

> **Sample post.** Replace or delete this file (`src/content/blog/quorum-intersection.md`).

## The requirement

Safety in BFT state machine replication rests on one property: any two quorums must share at least one **honest** replica.

## Counting the overlap

With $n$ replicas, at most $f$ Byzantine, and quorums of size $q$, two quorums overlap in at least $2q - n$ replicas. We need that overlap to exceed $f$:

$$
2q - n > f
$$

Quorums must also be reachable when $f$ replicas stay silent, so $q \le n - f$. Combining the two gives

$$
2(n - f) - n > f \;\Longrightarrow\; n > 3f
$$

### In code

```go
// smallest n and matching quorum size for a given f
func minReplicas(f int) (n, q int) {
	n = 3*f + 1
	q = 2*f + 1
	return
}
```

| Symbol | Meaning |
| --- | --- |
| $n$ | number of replicas |
| $f$ | maximum faulty replicas |
| $q$ | quorum size |
