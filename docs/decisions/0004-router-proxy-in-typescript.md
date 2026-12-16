# 0004 The funded router proxy is a TypeScript Cloudflare Worker, not Rust

## Context

`AGENTS.md` section 7 prefers Rust for code that runs outside the browser. The only server piece of ShambaLink is the publisher funded router, a small proxy of about two hundred lines that adds a secret key, enforces limits and streams the provider's reply back unchanged.

## Decision

Write it in TypeScript on Cloudflare Workers. The limit logic lives in a pure module tested with `node --test`, and the Worker entry is a thin shell around it. Rust through `workers-rs` would add a WebAssembly toolchain, a second test stack and a larger cold start for no gain on this hot path.

## Consequences

- No Rust crate ships in the first release, so the Rust gates in `AGENTS.md` section 6 do not apply yet. They apply again the day a crate is added under `server/crates/`.
- Stage One conformance is checked with the organizers' draft script and the skill's scripts, not with a crate of our own.
