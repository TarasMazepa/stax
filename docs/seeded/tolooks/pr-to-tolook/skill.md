---
name: pr-to-tolook
description: >-
  Extracts architectural inquiries, backlog ideas, and implementation spikes from a GitHub pull request and converts it into a structured ToLook in tolooks.md. Use when the user asks to shelve, convert, or close an older or exploratory PR to revisit later with fresh eyes.
---

# PR to ToLook

This skill guides the agent in analyzing an existing GitHub pull request—especially older, stalled, prototype, or paused PRs—extracting its core intent, context, and prototype insights, converting it into a structured entry in `tolooks.md`, and cleanly closing the PR so the work can be revisited later with fresh eyes.

## Why Convert a PR to a ToLook?

Older PRs frequently accumulate merge conflicts, touch deprecated APIs, or suffer from scope drift. Leaving them open clutters the review queue, generates noise in automated health audits, and consumes CI resources; closing them outright discards valuable research, architecture discussions, and prototype code.

Converting a PR into a ToLook preserves:
1. **The Core Intent**: The underlying problem statement or capability stripped of obsolete implementation details.
2. **The Direction**: The technical approach worth pursuing (or avoiding) next time.
3. **The Know-How**: Non-obvious insights discovered while building the prototype—constraints, gotchas, and design tensions that are not evident from reading the code.
4. **A Pointer Back**: A link to the PR and branch so the full prototype can be consulted on demand.

### What to Leave Out
A ToLook is about ideas and direction, not a code review of the prototype. The PR stays linked, so do not copy what can be read there:
- Commit SHAs, diff stats, file-by-file change lists, dependency trees.
- Nitpicks and trivial findings (a misnamed field, a hard-coded path, a typo, a missing test) that any implementer would notice and fix anyway.
- Details of how the code drifted since the PR was opened (renamed variables, new flags); "no longer merges cleanly" is enough.

Keep a detail only if it would change *how* someone approaches the problem.

---

## Workflow

### 1. Ingest & Inspect the PR
Given a PR number or URL (e.g. `119` or `https://github.com/TarasMazepa/monoapp/pull/119`):

1. Inspect PR metadata, comments, and diff using `gh`:
   ```bash
   gh pr view <PR> --json number,title,body,author,createdAt,url,headRefName,baseRefName,files,additions,deletions,changedFiles,comments
   gh pr diff <PR>
   ```

2. Read key changed files or diff excerpts to understand the prototype mechanism and where the friction occurred.

### 2. Synthesize & Distill (The "Fresh Eyes" Lens)
Analyze the PR critically, asking "what would I want to know before starting this from scratch?":
- **Tags**: One to three comma-separated kebab-case tags; reuse existing ones (`bun docs/seeded/tolooks/tolooks.ts tags`) before adding new ones.
- **Idea**: A concise 1–2 sentence statement of the desired capability or refactoring.
- **Context**: Link the PR and branch, and say in a sentence why it was shelved (e.g., stale, architectural rethink, superseded by other work).
- **Investigation**:
  - **Approach Tried**: One or two sentences on the technical mechanism the prototype used.
  - **Know-How**: The non-obvious lessons—design tensions, constraints, or pitfalls discovered (e.g., "exporting display strings instead of raw values makes the output unsortable"). Skip anything trivial.
  - **Direction**: The recommended way forward, plus a real alternative only if one exists.
  - **Open Questions**: Decisions to make when the ToLook is picked up.

### 3. Record in `tolooks.md` & Open a New PR
1. Locate `tolooks.md` in the repository root. If absent, initialize it from [template.md](../template.md).
2. Determine the next sequential item number under `## Active ToLooks`.
3. Append or insert the synthesized ToLook block.
4. Open a new PR capturing the `tolooks.md` addition (e.g., `stax commit -Abdn "Add ToLook for PR #<PR>" --accept-all`).

#### Recommended ToLook Schema
```markdown
- [ ] **<Next Number>. <Title>**
  - **Tags**: <tag>, <tag>
  - **Idea**: <1–2 sentence statement of what to explore or solve.>
  - **Context**: Originated from PR [#<PR>](<PR_URL>) (branch `<branch>`). <One sentence on why it was shelved.>
  - **Investigation**:
    - *Approach Tried*: <1–2 sentences on the mechanism the prototype used.>
    - *Know-How*: <Non-obvious lessons, constraints, or design tensions discovered.>
    - *Direction*: <Recommended way forward; mention an alternative only if it is genuinely viable.>
    - [ ] <Open question or decision to make>
    - [ ] <Open question or decision to make>
```

Aim for a ToLook that fits on one screen; if it grows longer, it is probably restating the PR.

### 4. Close the Original PR Cleanly (Bidirectional Traceability)
> [!IMPORTANT]
> Wait until the new ToLook PR is reviewed/approved (or merged) and you are happy with how the idea is captured in `tolooks.md`. Always ask the user for confirmation before closing the original PR.

Once the new PR is ready and the user confirms:
1. Post a comment on the original PR referencing both the new PR and `tolooks.md`:
   ```bash
   gh pr comment <PR> --body "Converted into ToLook in \`tolooks.md\` via #<NEW_PR> to preserve context and allow a fresh approach. Closing PR."
   ```
2. Close the original PR:
   ```bash
   gh pr close <PR>
   ```
3. Optionally prune local or remote branches if no longer needed:
   ```bash
   git branch -D <branch> 2>/dev/null || true
   ```
