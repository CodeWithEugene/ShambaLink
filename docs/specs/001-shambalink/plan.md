# ShambaLink implementation plan

**Branch** `main`, as the team chose | **Date** 2026-12-16, amended after the build | **Spec** `docs/specs/001-shambalink/spec.md`

## Summary

Build the farmer facing open agentic site and three seeded dealer sites from one template, using the reference browser runtime unchanged. A private mandate holds the budget and phone. Dealer quotes cross origins over the reference action bridge. A pure TypeScript comparator decides the award, a confirmed reservation runs in the dealer's own window, and a receipt closes the loop. A small Worker proxy gives a keyless judge path beside BYOK. DealerKit is released as the community contribution.

## Technical Context

- Language and version, JavaScript ES modules with JSDoc types checked by `tsc` 7 in strict mode on the web platform (decision record 0003), TypeScript for the router Worker. Node.js 22 or newer for scripts and tests.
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
  sites.json                  production and local origins of every site
  shared/                     catalogue.js, money.js, dates.js, hash.js, quote.js, comparer.js, mandate.js, assistant-mount.js, base.css
  farmer/                     the farmer site's source
    index.html, styles.css, site.js, site-actions.js, favicon.svg
    shambalink.hocon          two agents, shamba_agent and reservation_desk
    agent-manifest.json, links.json
    js/                       app.js (page boot and view), farmer-page.js (state and rules), dealers.js, i18n.js
    bridge/bridge-actions.js  get_public_dealer_reference, shared with *
    lib -> ../shared, runtime -> vendored runtime
  dealerkit/                  DealerKit
    build.mjs, headers.mjs, README.md, LICENSE
    template/                 index.html, styles.css, theme.css, site.js, site-actions.js, js/, bridge/
  dealers/                    kitale-agro/, eldoret-farm/, molo-seed/, each dealer.json and price-book.json
  scripts/                    build.mjs, serve.mjs, deploy.mjs, gates.mjs, screenshots.mjs, secrets.mjs
  tests/                      unit/, property/, contracts/, integration/, security/, privacy/, e2e/, fixtures/
  dist/                       built origins, never committed
server/
  router-proxy/               Cloudflare Worker: src/proxy.ts, src/worker.ts, test/, wrangler.jsonc
```

Structure decision. Each origin is built into its own folder under `client/dist/<env>/`, from sources that share code through links rather than copies. Nothing is added at the root. Decision record 0002.

## Phase 0 Research

Resolved in `research.md`. The runtime is the reference runtime, the network format is the skill HOCON, the bridge carries the quote read and the reservation write, the funded router is a separate origin with `publisher_funded: true`, and the comparator is pure TypeScript tested with property tests.

## Phase 1 Design

Data model in `data-model.md`. Contract schemas in `contracts/`. Quickstart in `quickstart.md`. The private context rules are minimal, the farmer front agent never has a rule to read the budget or the phone, and the comparator runs inside site code where the page state is allowed.

## Test Strategy

Unit and property tests on `comparer.js`, `quote.js`, `mandate.js`, `money.js`, `dates.js`, `hash.js`, `FarmerPage` and `DealerStore`. Contract tests validate every manifest and network against the schemas and the skill build. Integration tests drive the real runtime in Node with a scripted model. Browser tests run all four origins locally with the real headers and a scripted model router. Playwright end to end tests cover the ten flows. Security and privacy tests capture requests. Accessibility checks with axe. Coverage target 90 percent on `src/lib` and the action handlers, mutation testing not set up yet, recorded in `docs/measurements.md`.

## Complexity Tracking

None. No principle is violated.
