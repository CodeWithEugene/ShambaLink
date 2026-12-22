# 0010 Upgrade the vendored runtime again

## Context

Upstream main at commit a54a1e4, 22 December 2026, had moved on from the copy recorded in [0007](0007-runtime-upgrade.md). Otari's sign in now runs on `api.otari.ai`, with a second region for Europe, so the Connect with Otari button in our copy pointed at the old address. An unknown consent answer now counts as a decline, and the deadline clock no longer counts time spent in a dialog.

## Decision

Copy the whole `agentify-website` skill folder from upstream, unedited, and rerun every gate.

## Consequences

- Visitors with an Otari account in either region can connect without pasting a key. The sign in itself needs an account, so no automated test covers it.
- Any later upstream change needs the same step before the submission is frozen.
