# Deno + `dax` (TypeScript) Scripting Reference

Reference guide for writing or rewriting single-file automation scripts in **TypeScript on Deno + `dax` (`jsr:@david/dax`)** instead of Python or complex `bash`/`awk` pipelines.

> **When to use**: Tiny 5-line POSIX glue stays in `bash`; permanent, polished CLI tools graduate to **Dart** (`monolib`). Use **Deno + `dax` (TypeScript)** for the middle tier when you need real loops, JSON shaping, HTTP `fetch()`, or clean subprocess piping without `package.json` or `pubspec.yaml` boilerplate.

---

## 1. Single-File Starter Template

```ts
#!/usr/bin/env -S deno run --allow-run --allow-read --allow-env
import $ from "jsr:@david/dax@0.42.0";

const branch = await $`git branch --show-current`.text();
const changed = await $`git status --porcelain`.lines();

console.log({ branch, changedCount: changed.filter(Boolean).length });
```

- **Zero project files**: Drop a single `.ts` file anywhere — no `package.json`, `node_modules`, or `tsconfig.json`.
- **Inline version pinning**: Pin dependencies directly in `jsr:@david/dax@<version>` (or `npm:` when needed).
- **Safe interpolation**: `` $`cmd ${arg}` `` auto-escapes interpolated values against shell injection.
- **Fluent output**: `.text()`, `.lines()`, `.json()`, `.noThrow()`, `.cwd(dir)`, `.env(map)`.
- **Minimal permissions**: Grant only the `--allow-run`, `--allow-read`, `--allow-write`, `--allow-net`, `--allow-env` flags the script actually needs (or `--allow-all` for trusted local glue).

---

## 2. Verification Before Pushing

Deno includes strict type-checking, formatting, linting, and testing in one binary:

```bash
deno check script.ts
deno fmt --check script.ts
deno lint script.ts
```

*(Run `deno fmt script.ts` to auto-format.)*

---

## 3. GitHub Actions

```yaml
- uses: denoland/setup-deno@v2
  with:
    deno-version: v2.x
- run: deno check path/to/script.ts
- run: deno run --allow-read --allow-run path/to/script.ts
```
