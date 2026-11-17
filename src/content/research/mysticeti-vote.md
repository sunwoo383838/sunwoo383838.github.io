---
title: "Mysticeti Vote"
subtitle: "Uncertified DAG-BFT as election infrastructure"
summary: "An e-voting protocol that combines threshold anonymous credentials and OPRF nullifiers for unique registration with verifiable shuffles and threshold decryption for coercion resistance and public verifiability."
date: 2026-08-01
status: "Paper in preparation"
tag: "DAG-BFT · Crypto"
stack: "Rust · Groth16 · Pedersen DKG · 10-node WAN"
visual: dag
links:
  code: ""
---

## Overview

An application-specific blockchain for elections built on uncertified DAG-BFT consensus, with the bulletin board's trust distributed across validators.

## Cryptographic stack

- Groth16 zero-knowledge proofs
- Pedersen DKG threshold keys
- Bayer–Groth verifiable shuffle
- Chaum–Pedersen threshold decryption

## Implementation

Rust implementation evaluated on a 10-node WAN deployment.
