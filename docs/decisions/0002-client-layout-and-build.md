# 0002 Client layout, source folders and one build into dist

## Context

The plan first served the farmer site straight from `client/` and put the seeded dealer sites at a root level `dealer-sites/` folder. The second breaks the frozen root rule in `AGENTS.md` section 2. The first would publish `src/`, `tests/`, `node_modules/` and the dealer sources on the farmer origin. The farmer site and every dealer site also need the same pure modules, the catalogue, the quote rule and the money helpers, and each published folder must stand on its own on a static host.

## Decision

- `client/farmer/` is the source of the farmer site. `client/dealerkit/` is the DealerKit template and its build. `client/dealers/<id>/` holds only each seeded dealer's `dealer.json` and `price-book.json`. `client/shared/` holds the pure modules every site uses.
- Source folders link `runtime/` to the vendored runtime and `lib/` to `client/shared/` with symbolic links, so the type check and an editor see real files and nothing is copied by hand.
- One script, `client/scripts/build.mjs`, assembles every published origin into `client/dist/<site>/`, follows the links into real files, writes each dealer site from DealerKit, runs the skill's `build_network.mjs` on every site and checks the result. `client/dist/` is never committed.
- Source files carry the production origins from `client/sites.json`. `build.mjs --env local` swaps them for loopback origins, so the same source runs on one machine and on the web.

## Consequences

- Each folder in `client/dist/` is exactly what one origin serves, and nothing else.
- Generated files (`*.network.json`, `bridge/action-bridge.html`, `bridge/agent-manifest.json`, `.well-known/`, `agent-mcp.json`) are never edited by hand, since they only exist in `dist/`.
- `AGENTS.md` section 3 is updated to this tree.
