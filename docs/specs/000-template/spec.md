# NNN short name feature specification

**Feature Branch** `NNN-short-name`

**Created** YYYY-MM-DD

**Status** Draft

**Input** One paragraph, the user outcome this feature delivers.

## 1. Summary and framing

The problem, who has it, the outcome we want, and why this is worth building now.

## 2. Goals and non goals

What this feature does and, explicitly, what it refuses to do.

## 3. Users and jobs

Every actor, including the human visitor, another site's agent calling ours, our agent calling a peer, the JSON inspector and the judge.

## 4. Flows end to end

Every path from first click or first agent turn to final state, the happy path and every branch, including cancel, back, retry and concurrent edit. Each flow is also an independent testable user story with a priority.

### User Story 1, short title (Priority: P1)

Description, why this priority, independent test, acceptance scenarios in Given, When, Then form.

### User Story 2, short title (Priority: P2)

The same shape.

### User Story 3, short title (Priority: P3)

The same shape.

## 5. Data

Shapes, types, ownership, lifecycle, retention and what is derived rather than stored.

## 6. Spec and web surface

The MVP Profile MUSTs this feature touches, the published files it reads or writes, the site actions it registers, the peer origins it contacts, the CORS headers and methods it needs, the MCP tools it exposes, and browser storage it uses.

## 7. Runtime architecture

Which parts run in the browser, which parts are Rust, and what happens on a cold load or when a peer is unreachable.

## 8. Contracts

JSON shapes of manifests, networks, action schemas, tool call arguments, model responses, error bodies, validation rules, versioning and backward compatibility.

## 9. State and concurrency

The state machine, who may write, what is atomic, and every interleaving that matters. Which race cases from `AGENTS.md` section 5 apply and why.

## 10. Failure modes and recovery

What fails, how we detect it, what the user sees, how it recovers, and what is safe to retry.

## 11. Security and privacy

Trust boundaries, threat model, prompt injection from page content or peer sites, credential handling, private context, origin isolation and what is never logged or published.

## 12. Performance budgets

Cold load size, runtime bundle size, latency targets, token and step limits, and the point where the design stops working.

## 13. Observability

The local traces, logs and checks that prove the feature works, and the build or test failure that fires when it does not.

## 14. UX states

Loading, empty, partial, error, offline, stale and permission denied.

## 15. Accessibility

Keyboard paths, focus order, announcements and contrast, against WCAG 2.2 AA.

## 16. Rollout

Flags, ordering, cache busting, stale published files, and how to undo it.

## 17. Test plan

`AGENTS.md` section 5, mapped to the acceptance criteria in `test-plan.md`.

## 18. Acceptance criteria

Numbered, observable, and testable. Every one of them maps to at least one automated test.

## 19. Risks, assumptions and open questions

With an owner and a resolution.
