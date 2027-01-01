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
- **Paths**: build them with `$.path` (`$.path(import.meta.dirname).join("..", "data.json")`) and read, write, make and remove through the result (`.readText()`, `.writeJson(value)`, `.mkdir()`, `.remove()`), instead of `node:path` and `node:fs`. Two things it lacks: a temporary folder (`mkdtemp` from `node:fs/promises`) and a search through sub-folders (`Bun.Glob`).
- **Why `dax-sh` over `Bun.$`**: `dax-sh` preserves TTY output and provides `.lines()`, `.json()`, `.noThrow()`, `$.path`, and `$.progress`, whereas `Bun.$` pipes stdout/stderr and lacks `dax` helpers.

---

## 2. Dates: `Temporal`

`Temporal` is built into Bun, with no import. Use `Temporal.PlainDate` for calendar dates instead of `Date` and millisecond math:

```ts
const today = Temporal.Now.plainDateISO("America/New_York");
const start = Temporal.PlainDate.from("2026-12-30");
const weeks = start.until(today, { largestUnit: "weeks" }).weeks;
const nextWeek = today.add({ weeks: 1 }).toString(); // "YYYY-MM-DD"
```

- **No `Date.UTC(...)` or `86_400_000`**: `Date` counts months from 0 (`Date.UTC(2026, 11, 30)` is December 30), and day counts made by dividing milliseconds are easy to get off by one.
- **Name the time zone**: `new Date().toISOString().slice(0, 10)` is the date in UTC, which in the Americas is already tomorrow by the evening. `Temporal.Now.plainDateISO()` without a zone takes the machine's, and CI runners are on UTC.

---

## 3. JSON Lines

For files people edit (lists, settings), skip blank lines, parse each line with `JSON.parse`, and name the line when it fails, so a typo stops the script instead of quietly changing what it does:

```ts
async function readJsonl(file: string): Promise<unknown[]> {
  const records: unknown[] = [];
  const lines = (await Bun.file(file).text()).split("\n");
  for (const [index, line] of lines.entries()) {
    if (line.trim() === "") continue;
    try {
      records.push(JSON.parse(line));
    } catch (error) {
      throw new Error(`${file}:${index + 1}: ${(error as Error).message}`);
    }
  }
  return records;
}
```

- **Not `Bun.JSONL.parse` for those**: it returns the records before the first invalid line, and no error. A typo on line 5 silently drops line 5 and everything after it.
- **Check the fields you use**: a missing or misspelled field reads as `undefined`, not as an error, and `NaN` or `undefined` in a comparison is just `false`.
- **Large files and streams** (downloads, subprocess output): `Bun.JSONL.parseChunk(bytes)` returns `{ values, read, done, error }`. When `done` is `false` without an `error`, the last line is incomplete: keep the bytes from `read` on and add the next chunk. With an `error`, the line at `read` is invalid.

---

## 4. Numeric Options

`parseArgs` from `node:util` rejects unknown options, but every value is a string, and `Number()` accepts too much: `Number("")` is `0`, `Number(" 4 ")` is `4`, `Number("1e3")` is `1000`, `Number("0x10")` is `16`, and `Number("abc")` is `NaN`, which then fails every comparison silently. Check the text first:

```ts
import { parseArgs } from "node:util";

const { values } = parseArgs({ options: { "min-lines": { type: "string", default: "5" } } });
const text = values["min-lines"];
if (!/^\d+$/.test(text)) {
  console.error(`--min-lines must be a whole number, not "${text}"`);
  process.exit(1);
}
const minLines = Number(text);
```

---

## 5. Verification Before Pushing

Bun transpiles TypeScript without type-checking at runtime, so check the types with [typecheck.ts](typecheck.ts), which runs `tsc` (`strict`, `noUnusedLocals`) over every script of the repository:

```bash
bun docs/seeded/scripting/typecheck.ts            # the scripts/ folder
bun docs/seeded/scripting/typecheck.ts tools bin  # other folders, relative to the repository root
```

- **No project files**: it works on a copy in a temporary folder, so the repository gets no `node_modules`, `package.json` or `tsconfig.json`.
- **Versioned imports**: `tsc` does not know `"dax-sh@0.44.1"`; the copy imports `"dax-sh"` and that version is installed. Two scripts that pin different versions of one package are reported as an error.
- **Only the folders named**: the copy holds their `.ts` files and nothing else, so a script that imports from a folder left out, or imports a JSON file, gets "Cannot find module". Name the folders that import from one another in one run, not a sub-folder alone, and read JSON at run time (`await Bun.file(path).json()`).
- **In CI**: run it on pull requests that change a script.

```yaml
- uses: actions/checkout@v7
- uses: oven-sh/setup-bun@v2
- run: bun docs/seeded/scripting/typecheck.ts
```

For one file outside a repository, `bunx tsc --noEmit script.ts` still works when its imports have no versions.

Format the scripts with [format.ts](format.ts), which runs Prettier over the `.ts` files of the folders it is given:

```bash
bun docs/seeded/scripting/format.ts                    # formats the scripts/ folder and names the files it changed
bun docs/seeded/scripting/format.ts --check            # writes nothing; exits 1 when a file isn't formatted
bun docs/seeded/scripting/format.ts --check tools bin  # other folders, relative to the repository root
```

- **One version**: Prettier's version is set in the script, so every repository formats the same way. It runs through `bunx`, so there is nothing to install and no `package.json`.
- **The repository's settings**: a `.prettierrc` at the root, for example `printWidth: 120`. Without one Prettier's defaults apply (80 columns).
- **Tagged templates**: Prettier also formats the text inside `html`, `css`, `graphql` and `markdown` tagged templates, which changes what a script that builds such text puts out. `embeddedLanguageFormatting: "off"` in `.prettierrc` leaves the templates as written.
- **Adopting it**: add the `.prettierrc` and the files as the script leaves them in a pull request of their own, with nothing else in it.
- **In CI**: run it with `--check` on pull requests that change a script.

```yaml
- uses: actions/checkout@v7
- uses: oven-sh/setup-bun@v2
- run: bun docs/seeded/scripting/format.ts --check
```

---

## 6. GitHub Actions

```yaml
- uses: oven-sh/setup-bun@v2
- run: bun run path/to/script.ts
```
