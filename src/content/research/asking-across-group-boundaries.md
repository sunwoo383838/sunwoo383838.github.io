---
title: "Asking Across Group Boundaries"
subtitle: "Request Mediation and Information Selection in LLM Multi-Agent Systems"
summary: "In authorization-partitioned LLM multi-agent systems, we measure where requests lose information as they cross group boundaries, and reduce that loss with boundary gateways (pull-by-proxy)."
date: 2026-10-01
status: "AAMAS 2027 · Under review"
tag: "Multi-Agent"
stack: "Sunwoo Lim, Kwanwoo Kim · Qwen3.5 · worldgen benchmark"
visual: groups
links:
  paper: ""
---

## Problem

When agents are organized into groups that cannot read each other's state, every request that crosses a group boundary is decided with partial information: the requester sees only the other group's card, the responder answers from its own context, and any context budget drops information regardless of task relevance.

## Approach

A gateway placed at each group boundary turns an impossible cross-domain pull into an intra-domain pull plus a cross-domain push (*pull-by-proxy*), selecting what crosses the boundary on behalf of the group.

## Evaluation

Conditions from direct agent-to-agent communication up to ingress gateways, evaluated on a purpose-built benchmark (worldgen) with groups of varying number and horizon.
