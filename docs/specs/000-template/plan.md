# NNN short name implementation plan

**Branch** `NNN-short-name` | **Date** YYYY-MM-DD | **Spec** `docs/specs/NNN-short-name/spec.md`

## Summary

The primary requirement and the technical approach in one paragraph.

## Technical Context

- Language and version
- Primary dependencies
- Storage
- Testing
- Target platform
- Project type
- Performance goals
- Constraints
- Scale and scope

## Constitution Check

Gate before research and again after design, against `.specify/memory/constitution.md`. List each principle and how the design satisfies it. Record any violation in Complexity Tracking with the reason and the rejected simpler alternative.

## Project Structure

### Documentation for this feature

`spec.md`, `research.md`, `data-model.md`, `contracts/`, `quickstart.md`, `tasks.md` and `test-plan.md` inside `docs/specs/NNN-short-name/`.

### Source code

The exact files the feature adds or changes, inside `client/`, `server/` or `docs/` only.

## Phase 0 Research

Resolved questions and decisions, in `research.md`.

## Phase 1 Design

Data model, contracts and quickstart, in `data-model.md`, `contracts/` and `quickstart.md`.

## Test Strategy

Levels from `AGENTS.md` section 5 that apply, where they live, and the coverage and mutation floors.

## Complexity Tracking

Only when a principle is violated, the reason and the rejected simpler alternative.
