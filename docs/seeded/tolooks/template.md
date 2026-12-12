# ToLooks

Exploratory scratchpad for backlog ideas, investigative spikes, architectural inquiries, and future refactors.

---

## Core Focus & Architecture Thesis (Optional)

> Add high-level domain axioms, architectural constraints, or core thesis statements here if applicable to this repository.

---

## Active ToLooks

> Each item starts with a `Tags` line. List items with `bun docs/seeded/tolooks/tolooks.ts index [tag...]`; see existing tags with `bun docs/seeded/tolooks/tolooks.ts tags`.

- [ ] **1. <Descriptive Title>**
  - **Tags**: <tag>, <tag>
  - **Idea**: <Concise 1–2 sentence statement of what to explore, build, or refactor.>
  - **Context**: <Why this matters, what triggered this inquiry, and relevant background details or failure modes.>
  - **Investigation**:
    - <Exploration step, architectural trade-off, or candidate design option 1>
    - <Exploration step, architectural trade-off, or candidate design option 2>
    - [ ] <Action item or phased implementation step>
    - [ ] <Action item or phased implementation step>

---

## Resolved Architectural Decisions

> Keep `tolooks.md` focused on active work. Once resolved, delete trivial/self-explanatory entries, or compact ADR-worthy decisions (title, `Tags`, `Status`, and concise `Resolution` without stale exploration checklists) and move them to `looked-at.md`.

- [x] **0. <Example Resolved Item Title>**
  - **Tags**: <tag>
  - **Status**: Implemented in [`path/to/file`](path/to/file) or PR #XX.
  - **Resolution**:
    1. <Key decision summary and why this architectural path was chosen.>
    2. <Summary of changes implemented and files touched.>

---

## Related Documentation

- [agents.md](agents.md) — Agent guidelines and ToLooks rules.
- [docs/seeded/tolooks/readme.md](docs/seeded/tolooks/readme.md) — ToLooks concept and lifecycle guide.
