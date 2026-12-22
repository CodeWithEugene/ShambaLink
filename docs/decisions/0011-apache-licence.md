# 0011 Apache License 2.0 for the whole repository

## Context

Only DealerKit carried a licence. Without one, nobody else could legally reuse the rest of the code, which sits badly with an open web entry.

## Decision

Everything we wrote is under the Apache License 2.0, in [LICENSE](../LICENSE). DealerKit and the vendored runtime already use it, so one licence covers every published site. MIT is shorter but grants no patent rights. A copyleft licence such as the AGPL would put off the dealers and cooperatives we want to adopt the kit.

## Consequences

- The file lives in `docs/`, because the root is frozen. GitHub looks for a licence at the root, so its sidebar may not show one. The README links to it instead.
- The starter repository in `docs/reference/agentic-web` keeps its own licence files and its authors' copyright.
- The licence covers copyright and patents, not the ShambaLink name.
- Anyone may reuse the code, including commercially. Copies already given out under the licence keep it.
