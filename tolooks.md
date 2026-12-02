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

- [ ] **4. Browser Extension: Show the Author's Related PRs on a GitHub PR Page**
  - **Idea**: When viewing a pull request on GitHub, have the browser extension fetch the PRs related to it (the author's other PRs in the repo, ideally the stack it belongs to) so a follow-up can render them inline on the PR page.
  - **Context**: Originated from PR [#499](https://github.com/TarasMazepa/stax/pull/499) (branch `feature/fetch-pr-list-api-logic-pr1`), the first of a planned two-PR series (fetch now, render next); open since 2025-02 with no review and no longer merges cleanly. Related: PR [#446](https://github.com/TarasMazepa/stax/pull/446) (custom GitHub hostnames and popup reorganization), already converted into ToLook 3 via [#1492](https://github.com/TarasMazepa/stax/pull/1492); both reshape the same `GitHubService` layer and should be reconsidered together.
  - **Investigation**:
    - *Prior Art*: The content script detects `/<owner>/<repo>/pull/<n>` paths, asks the background script for the auth state, and calls a new `GitHubService.getAllPullRequests`, which pages through `search/issues` with `repo:<owner>/<repo> is:pr author:<login>` (100 per page, sorted by update) and only logs the result. The same PR also dropped `redirect_uri` from the OAuth flow and pinned the extension ID with a manifest `key`.
    - *Friction*: The search API returns issue-shaped items without head/base refs, so it cannot reveal how PRs stack on each other, which is the information stax users actually want; it is also capped at 1,000 results and has a separate, tighter rate limit. Fetching every page on each PR page load is wasteful, and a run-once content script misses GitHub's client-side (Turbo) navigation between pages. Filtering by the *viewer's* login rather than the PR's author shows the wrong list on other people's PRs. Calling the GitHub API straight from the content script mixes token handling into page code, and the OAuth changes were unrelated to fetching PRs.
    - *Candidate Options*: (a) Build the stack from the current PR outward via the REST pulls API (`pulls?head=` / `pulls?base=` following branch names), fetching only the chain and caching it per repo. (b) Use one GraphQL query for the author's open PRs with `headRefName`/`baseRefName` and derive the stack client-side. In both cases route API calls through the background script and re-run on Turbo navigation events.
    - [ ] Should the list show the whole stack (parents and children of the current PR) or just the author's open PRs in the repo?
    - [ ] Where should the rendered list live on the PR page, and how is it kept from breaking when GitHub changes its DOM?
    - [ ] Should the auth/manifest-key changes be split into their own PR, aligned with the auth direction chosen in ToLook 3?

- [ ] **5. Distribute stax via Nix (Flake and/or nixpkgs)**
  - **Idea**: Let Nix users install and run stax (`nix run`, flake input, or `nixpkgs`) with the package kept current automatically on every release, as tracked in issue [#401](https://github.com/TarasMazepa/stax/issues/401).
  - **Context**: Originated from PR [#675](https://github.com/TarasMazepa/stax/pull/675) (branch `nix`, from a fork), described as a milestone toward #401; open since 2025-05 with review feedback unaddressed and no longer merges cleanly.
  - **Investigation**:
    - *Approach Tried*: A root `flake.nix` (via `flake-utils`, pinned `nixos-24.05`) wraps the prebuilt release zips with `fetchzip` per system, reading the version from `VERSION` and embedding per-platform hashes between marker comments; helper scripts prefetch the hashes and splice them in, and a workflow on `VERSION` changes opens a PR with the new hashes.
    - *Know-How*: Prebuilt-binary hashes can only be computed after the release assets exist, so a flake that reads `VERSION` from the same commit is broken between the version bump and the hash-update PR; the update must hang off the release being published, i.e. live in `release-distribution-trigger.yml` alongside homebrew/chocolatey/docker (as review requested). Releases now ship only `macos-arm`, `linux-x64` and `windows-x64` zips, so the prototype's `x86_64-darwin` target would 404 and `aarch64-linux` is missing. Prebuilt Dart AOT binaries are dynamically linked and may need `autoPatchelfHook` on NixOS, while upstream `nixpkgs` prefers building from source (`buildDartApplication`). The scripts used Bash 4 associative arrays, which the repo's Bash 3.2 rule forbids.
    - *Direction*: Keep Nix files under a `nix/` folder (like `chocolatey/`), make the hash bump a job in `release-distribution-trigger.yml` mirroring the homebrew update script, and add an install test workflow like `chocolatey-test.yml`. Alternative: skip the in-repo flake and submit a source-built package to `nixpkgs`, letting its update bots track releases.
    - [ ] In-repo flake (fast, maintained here) vs. upstream `nixpkgs` package (discoverable, maintained by Nix tooling), or both?
    - [ ] Wrap prebuilt binaries or build from source with `buildDartApplication`?
    - [ ] Which systems to support, and should `aarch64-linux`/`x86_64-darwin` release zips be added to make that possible?

## Resolved Architectural Decisions

*(No resolved architectural decisions recorded yet.)*

---

## Related Documentation

- [agents.md](agents.md) — Agent guidelines and ToLooks rules.
- [docs/seeded/tolooks/readme.md](docs/seeded/tolooks/readme.md) — ToLooks concept and lifecycle guide.
