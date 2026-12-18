# 0007 Upgrade the vendored runtime to upstream main

## Context

The vendored runtime in `docs/reference/agentic-web/skills/agentify-website/runtime/` was copied on 16 December 2026 at commit 5aa9057. Upstream main on 18 December had changed six files, `README.md`, `engine.js`, `llm.js`, `mcp.js`, `remote.js` and `runner.js`. The changes add a per message composition with at most 4 remote calls and 1 call per peer, a deadline clock that pauses while a dialog is open, `credentials: "omit"` on cross origin manifest and links fetches, a redirect refusal on MCP calls, and clearer abort tracing.

## Decision

Upgrade the vendored runtime to upstream main and rerun every gate and the official Stage One check. The call caps fit our flow. A quote turn calls three dealers once each. A reservation turn calls one dealer once. The upgrade also brings the small privacy and deadline improvements.

## Consequences

- Every gate passed after the upgrade, including the 26 browser tests and the official Stage One check on all four origins.
- The runtime copy is no longer behind upstream at the time of the freeze.
- If a later change to the model loop calls the same dealer twice in one message, the per peer cap will refuse the second call. The flow already avoids that.
