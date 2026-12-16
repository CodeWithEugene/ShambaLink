# 0003 Browser code is JavaScript with checked JSDoc types

## Context

`AGENTS.md` asks for strict TypeScript in the browser. The reference runtime, the skill templates and every example site are plain ES modules that a static host serves as they are. A TypeScript compile step would add a bundler or an emit folder between the source and the published origin, and the runtime would still be plain JavaScript.

## Decision

Our browser modules are ES modules with JSDoc types and a `// @ts-check` line. `tsc --noEmit` runs in strict mode over them with `allowJs`, so the compiler checks every type, null case and import, and the files the browser loads are the files we wrote. The runtime is not checked, because we never edit it. The Worker in `server/router-proxy/` is TypeScript, which Wrangler bundles and Node runs directly for tests.

## Consequences

- No build step between source and the served page, which keeps the conformance story and debugging simple.
- The type check still gates every change through `pnpm run typecheck`.
