# ToLooks

Exploratory scratchpad for backlog ideas, investigative spikes, architectural inquiries, and future refactors.

---

## Active ToLooks

- [ ] **1. Convert Stale PRs (>3 Months) Using `pr-to-tolook` Skill**
  - **Idea**: Review and convert open pull requests older than 3 months into structured ToLooks in `tolooks.md` using the `pr-to-tolook` skill, then cleanly close the stale PRs after confirmation.
  - **Context**: As of 2026-11-14, 9 open PRs in `stax` have been hanging for more than 3 months (created before 2026-08-14), adding noise to health audits and accumulating merge drift.
  - **Investigation**:
    - [ ] [#1365](https://github.com/TarasMazepa/stax/pull/1365) [2026-07-24] *Add e2e benchmark for repositories with many merge commits*
    - [ ] [#1363](https://github.com/TarasMazepa/stax/pull/1363) [2026-07-22] *Add repository assertion helpers for e2e tests*
    - [ ] [#1171](https://github.com/TarasMazepa/stax/pull/1171) [2026-03-21] *Implement deterministic default remote and branch discovery algorithm*
    - [ ] [#1160](https://github.com/TarasMazepa/stax/pull/1160) [2026-03-21] *fix: improve stax rebase branch name matching to pick the shortest branch name*
    - [ ] [#892](https://github.com/TarasMazepa/stax/pull/892) [2025-08-04] *Winget release pipeline*
    - [ ] [#745](https://github.com/TarasMazepa/stax/pull/745) [2025-06-14] *added function to create permutations of commands*
    - [ ] [#675](https://github.com/TarasMazepa/stax/pull/675) [2025-05-19] *feat: nix flake which installs binary stax*
    - [ ] [#499](https://github.com/TarasMazepa/stax/pull/499) [2025-02-26] *browser extension - (Fetching List of PRs) - PR1 Fetching pr list api logic*
    - [ ] [#446](https://github.com/TarasMazepa/stax/pull/446) [2025-01-25] *browser extension - extension custom hostnames & codebase organize*

- [ ] **2. Investigate and Fix Failing GitHub Actions (`c2w-wasm.yml`, `cli-dart-test.yml`, `ui-flutter-test.yml`)**
  - **Idea**: Diagnose and fix the three failing GitHub Actions workflows observed on 2026-11-14/15 so CI and scheduled builds on `main` and SDK bump PRs are green.
  - **Context**:
    - `c2w-wasm.yml` (`schedule` on `main`, [run #43681031629](https://github.com/TarasMazepa/stax/actions/runs/43681031629)): Docker build fails with `404 Not Found` fetching `bullseye-security` `.deb` packages (`xz-utils`, `libcurl4`, `git`).
    - `cli-dart-test.yml` (`push` on `main`, [run #43631209456](https://github.com/TarasMazepa/stax/actions/runs/43631209456)): 39 passed, 1 failed (`test/cli/about_test.dart: about about`).
    - `ui-flutter-test.yml` (`pull_request` on `update-flutter-to-3.50.0-and-dart-to-3.14.0-2026-11-14T13-27-52`, [run #43599889302](https://github.com/TarasMazepa/stax/actions/runs/43599889302)): `flutter analyze` reported 2 issues.
  - **Investigation**:
    - [ ] Update `c2w-wasm.yml` base image or bust stale `apt-get update` cache so Debian security packages resolve cleanly.
    - [ ] Inspect and fix the assertion mismatch in `test/cli/about_test.dart`.
    - [ ] Resolve the 2 `flutter analyze` issues in the UI package for Flutter 3.50.0 / Dart 3.14.0.

- [ ] **3. Browser Extension: Custom GitHub Hostnames (GitHub Enterprise) and Popup Code Organization**
  - **Idea**: Let the browser extension work on self-hosted / GitHub Enterprise instances, not just `github.com`, by letting users register extra hosts with their own API base URL and credentials; split the growing popup into reusable components, hooks, and services along the way.
  - **Context**: Originated from PR [#446](https://github.com/TarasMazepa/stax/pull/446) (branch `extension-custom-hostnames`), stacked on the since-closed PR #431; open since 2025-01 with no review and no longer merges cleanly. Related: PR [#499](https://github.com/TarasMazepa/stax/pull/499) (fetching the PR list API logic for the PR page) overlaps on the GitHub service layer and should be reconsidered together.
  - **Investigation**:
    - *Prior Art*: The popup gained a "Hosts" tab where a user adds `{domain, apiUrl, pat, active}` entries kept in `browser.storage.local`; the API service resolves the active host's `apiUrl` (falling back to `api.github.com`) and the background script hands out that host's PAT instead of the OAuth token. To reach arbitrary hosts the content script was switched to match `<all_urls>` and decides at runtime whether the current host is registered.
    - *Friction*: Injecting on `<all_urls>` is a large permission/privacy expansion for a niche feature; per-host `permissions.request` only works if hosts are declared as optional host permissions and the request happens directly in a user gesture (not after `await`s). OAuth via `launchWebAuthFlow` needs a client secret for the token exchange, which cannot be kept secret in an extension and is per-instance on Enterprise, hence the fallback to PATs. Host resolution was split between services (some paths still hard-code `api.github.com`) and host matching was a loose substring check, so one source of truth for "current host -> API base + token" is essential.
    - *Candidate Options*: (a) Declare `optional_host_permissions`, request access per host from the popup click, and register content scripts dynamically (`scripting.registerContentScripts`) only for granted hosts. (b) Keep `github.com` on OAuth (ideally device flow or a backend token exchange, no embedded secret) and support Enterprise via PAT only. (c) Land the popup component/hook/service split as its own small PR first, independent of the hostname feature.
    - [ ] Is GitHub Enterprise support worth the permission and auth complexity for the extension's current users?
    - [ ] Where should PATs live (session vs. local storage) and how are they scoped/validated per host?
    - [ ] How should Firefox (MV2) vs. Chrome (MV3) differences in optional permissions and dynamic content scripts be handled?

## Resolved Architectural Decisions

*(No resolved architectural decisions recorded yet.)*

---

## Related Documentation

- [agents.md](agents.md) — Agent guidelines and ToLooks rules.
- [docs/seeded/tolooks/readme.md](docs/seeded/tolooks/readme.md) — ToLooks concept and lifecycle guide.
