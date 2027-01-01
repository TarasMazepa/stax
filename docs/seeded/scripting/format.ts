#!/usr/bin/env -S bun --no-env-file
/**
 * format.ts
 * Formats the TypeScript files of a repository with Prettier, or checks that
 * they are formatted.
 * Seeded from repository-seed (docs/seeded/scripting/readme.md); propose
 * changes there.
 *
 *   bun docs/seeded/scripting/format.ts [--check] [folder...]
 *
 * Folders are relative to the repository root; the default is `scripts`.
 * Without --check it formats the files and names the ones it changed. With
 * --check it writes nothing and exits 1 when a file isn't formatted. Works
 * from any directory.
 *
 * Prettier's version is set here, so every repository formats the same way,
 * and it runs through `bunx`, so there is nothing to install. The settings
 * are the repository's own: a `.prettierrc` at its root. Only `.ts` files are
 * touched.
 */
import { parseArgs } from "node:util";
import $ from "dax-sh@0.44.1";

// This file lives at <root>/docs/seeded/scripting/format.ts.
const ROOT = $.path(import.meta.dirname).join("..", "..", "..");
const PRETTIER = "prettier@3.10.3";
const USAGE =
  "Usage: bun docs/seeded/scripting/format.ts [--check] [folder...]";

/** Prettier's exit code: 0, or with --check 1 when a file isn't formatted. */
async function format(folders: string[], check: boolean): Promise<number> {
  const files = folders.map((folder) => `${folder}/**/*.ts`);
  const mode = check ? ["--check"] : ["--write", "--list-different"];
  // --bun: Prettier runs on Bun also where Node is installed.
  const { code } = await $`bunx --bun ${PRETTIER} ${mode} ${files}`
    .cwd(ROOT)
    .noThrow();
  return code;
}

try {
  const { values, positionals } = parseArgs({
    options: {
      check: { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
    allowPositionals: true,
  });
  if (values.help) {
    console.log(USAGE);
    process.exit(0);
  }
  const folders = positionals.length > 0 ? positionals : ["scripts"];
  process.exit(await format(folders, values.check));
} catch (error) {
  console.error(`Error: ${(error as Error).message}`);
  console.error(USAGE);
  process.exit(1);
}
