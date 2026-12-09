# Bun + `dax-sh` (TypeScript) Scripting Reference

Reference guide for writing or rewriting single-file automation scripts in **TypeScript on Bun + `dax-sh`** instead of Python or complex `bash`/`awk` pipelines.

> **When to use**: Tiny 5-line POSIX glue stays in `bash`; permanent, polished CLI tools graduate to **Dart** (`monolib`). Use **Bun + `dax-sh` (TypeScript)** for the middle tier when you need real loops, JSON shaping, HTTP `fetch()`, or clean subprocess piping without `package.json` or `pubspec.yaml` boilerplate.

---

## 1. Single-File Starter Template

```ts
#!/usr/bin/env bun
import $ from "dax-sh@0.44.1";

const branch = await $`git branch --show-current`.text();
const changed = await $`git status --porcelain`.lines();

console.log({ branch: branch.trim(), changedCount: changed.filter(Boolean).length });
```

- **Zero project files**: Drop a single `.ts` file anywhere — when no `node_modules` directory is present, `bun run script.ts` automatically installs and caches imported npm packages globally without `package.json` or `tsconfig.json`.
- **Inline version pinning**: Pin dependencies directly in `import $ from "dax-sh@<version>"` (or other npm packages).
- **Safe interpolation**: `` $`cmd ${arg}` `` auto-escapes interpolated values against shell injection.
- **Fluent output**: `.text()`, `.lines()`, `.json()`, `.noThrow()`, `.cwd(dir)`, `.env(map)`.
- **Why `dax-sh` over `Bun.$`**: `dax-sh` preserves TTY output and provides `.lines()`, `.json()`, `.noThrow()`, `$.path`, and `$.progress`, whereas `Bun.$` pipes stdout/stderr and lacks `dax` helpers.

---

## 2. Verification Before Pushing

Bun transpiles TypeScript without type-checking at runtime, so run `tsc` when checking types:

```bash
bunx tsc --noEmit script.ts
```

*(Note: in directories with a `tsconfig.json`, run `bunx tsc --noEmit` without file arguments.)*

---

## 3. GitHub Actions

```yaml
- uses: oven-sh/setup-bun@v2
- run: bun run path/to/script.ts
```
