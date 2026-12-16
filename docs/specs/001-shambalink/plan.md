# ShambaLink implementation plan

**Branch** `001-shambalink` | **Date** 2026-12-16 | **Spec** `docs/specs/001-shambalink/spec.md`

## Summary

Build the farmer facing open agentic site and three seeded dealer sites from one template, using the reference browser runtime unchanged. A private mandate holds the budget and phone. Dealer quotes cross origins over the reference action bridge. A pure TypeScript comparator decides the award, a confirmed reservation runs in the dealer's own window, and a receipt closes the loop. A small Worker proxy gives a keyless judge path beside BYOK. DealerKit is released as the community contribution.

## Technical Context

- Language and version, TypeScript 5 on the web platform, ESM modules. Node.js 22 or newer for scripts and tests.
- Primary dependencies, none at runtime beyond what the reference runtime already carries. Development, `@playwright/test`, `vitest` or `node --test`, `fast-check` for property tests, ESLint and Prettier. Keep the list minimal.
- Storage, browser `sessionStorage` for the mandate and quotes, static JSON price books on dealer origins, no database, no cookies.
- Testing, unit and property tests with `node --test` and `fast-check`, contract tests on manifests and schemas, Playwright end to end on multiple origins, the skill scripts and the draft conformance script.
- Target platform, current desktop and mobile browsers, Chrome 120 or newer for the checker, Safari iOS, Android Chrome.
- Project type, static web application with several origins and one small Worker proxy.
- Performance goals, section 12 of the spec, interactive under 2.5 seconds on slow 4G, initial JS under 180 KB gzip.
- Constraints, frozen root, conformance to MVP Profile 0.3, no third party scripts, strict CSP and Trusted Types, private budget never in a model or peer request.
- Scale and scope, one farmer, three dealers, a few hundred judge visits a day, three weeks.

## Constitution Check

| Principle | How the design satisfies it |
| --- | --- |
| I. Conformance before creativity | Reference runtime unchanged, manifest, network, actions, bridge, CORS and private allow rules defined in the spec, draft conformance checklist run on every deploy |
| II. Spec before code, tests before merge | This suite, acceptance criteria AC-01 to AC-34 mapped in `test-plan.md`, property tests on the comparator, Playwright on the flows |
| III. Private context deny by default, binding decisions in code | Budget and phone only in private context, comparator pure and deterministic, reservation irreversible with confirmation and idempotency key |
| IV. Smallest complete change, deep modules | Reuse the skill templates and runtime, one `comparer` module with a narrow interface, one `mandate` module, one `quote` module, no abstractions beyond need |
| V. Open web first, real farmer on a phone | Static origins, mobile first, English and Kiswahili, keyless path, small model test, WCAG 2.2 AA |

No violation. No Complexity Tracking entry.

## Project Structure

### Documentation for this feature

```text
docs/specs/001-shambalink/
  spec.md
  plan.md
  research.md
  data-model.md
  quickstart.md
  tasks.md
  test-plan.md
  contracts/
    manifest.schema.json
    network.schema.json
    quote.schema.json
    reservation.schema.json
    actions.md
```

### Source code

```text
client/
  README.md
  package.json
  index.html                  farmer page with the assistant section
  site.js                     boots the runtime, mounts the chat
  site-actions.js             save_mandate, get_need_state, compare_quotes, prepare_reservation, confirm_reservation
  shambalink.hocon            network source
  shambalink.network.json     built, never hand edited
  agent-manifest.json         farmer manifest
  links.json
  price-books/                seeded public reference data, optional
  src/
    features/
      mandate/                form, state, version, private writes
      quotes/                 quote cards, comparison table, sources
      reservation/            confirmation dialog, dealer window handoff, receipt
      network-map/            origins and call arrows
      settings/               keyless note and BYOK entry, thin wrapper around runtime settings
    components/               shared presentational components
    lib/
      comparer.ts             pure comparator and ranking
      quote.ts                quote parsing, hashing, validation
      mandate.ts              mandate versioning and validation
      money.ts                KSh formatting
    styles/                   tokens, global styles
  public/                     fonts, images, logo
  tests/
    unit/
    property/
    contracts/
    e2e/
    security/
    privacy/
  runtime/                    copied unchanged from docs/reference/agentic-web/skills/agentify-website/runtime
  bridge/                     built
  .well-known/                built
client/dealer-template/       DealerKit, the reusable dealer template published as the community contribution
  README.md
  template/                   files with placeholders
  build.mjs
  dealer-actions.js
  dealer.hocon
  price-book.example.json
  tests/
dealer-sites/
  dealer-a/                   Kitale Agro Supplies, seeded
  dealer-b/                   Eldoret Farm Inputs, seeded
  dealer-c/                   Molo Seed and Feed, seeded
  README.md
server/
  README.md
  router-proxy/               Cloudflare Worker for the keyless path
    src/worker.ts
    wrangler.jsonc
    test/worker.test.ts
  scripts/
    check-headers.sh
```

Structure decision. Three kinds of origin live under `client/`, the farmer site at `client/`, the reusable template at `client/dealer-template/` and the seeded dealer sites at `dealer-sites/`. The funded router proxy is the only server piece and lives at `server/router-proxy/`. Nothing is added at the root.

## Phase 0 Research

Resolved in `research.md`. The runtime is the reference runtime, the network format is the skill HOCON, the bridge carries the quote read and the reservation write, the funded router is a separate origin with `publisher_funded: true`, and the comparator is pure TypeScript tested with property tests.

## Phase 1 Design

Data model in `data-model.md`. Contract schemas in `contracts/`. Quickstart in `quickstart.md`. The private context rules are minimal, the farmer front agent never has a rule to read the budget or the phone, and the comparator runs inside site code where the page state is allowed.

## Test Strategy

Unit and property tests on `comparer.ts`, `quote.ts`, `mandate.ts` and `money.ts`. Contract tests validate every manifest and network against the schemas and the skill build. Integration tests run the farmer site and two dealer sites on three local origins through the skill server. Playwright end to end tests cover the ten flows. Security and privacy tests capture requests. Accessibility checks with axe. Coverage target 90 percent on `src/lib` and the action handlers, mutation testing on the comparator module at 70 percent.

## Complexity Tracking

None. No principle is violated.
