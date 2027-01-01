#!/usr/bin/env -S bun --no-env-file
/**
 * typecheck.ts
 * Type-checks the single-file TypeScript scripts of a repository with `tsc`;
 * Bun runs them without looking at the types.
 * Seeded from repository-seed (docs/seeded/scripting/readme.md); propose
 * changes there.
 *
 *   bun docs/seeded/scripting/typecheck.ts [folder...]
 *
 * Folders are relative to the repository root; the default is `scripts`.
 * Exits 1 when there are type errors. Works from any directory.
 *
 * It works on a copy in a temporary folder: `tsc` needs the packages in a
 * node_modules folder, and one in the repository would turn off Bun's
 * automatic installs. `tsc` also does not know imports with a version
 * ("dax-sh@0.44.1"), so the copy has them without it and that version is the
 * one installed. Lines in the messages are those of the real files.
 *
 * What doesn't depend on each other runs at once: the scripts are read
 * together, and the packages install while the copies are written.
 */
import { mkdtemp } from "node:fs/promises";
import { tmpdir } from "node:os";
import $, { type Path } from "dax-sh@0.44.1";

// This file lives at <root>/docs/seeded/scripting/typecheck.ts.
const ROOT = $.path(import.meta.dirname).join("..", "..", "..");
const TOOLS = { typescript: "7.1.2", "@types/bun": "1.4.5" };
const COMPILER_OPTIONS = {
  strict: true,
  noUnusedLocals: true,
  noEmit: true,
  target: "ESNext",
  module: "Preserve",
  moduleResolution: "bundler",
  lib: ["ESNext", "DOM"],
  types: ["bun"],
  allowImportingTsExtensions: true,
  skipLibCheck: true,
};
/** An import with a version: the package, its version, the path inside it. */
const VERSIONED_IMPORT =
  /(?<=\bfrom |\bimport\()"((?:@[\w.-]+\/)?[\w.-]+)@([\w.-]+)((?:\/[\w.-]+)*)"/g;

/** A script of the repository: its path from the root, and its code. */
type Script = { file: string; code: string };

/** Whether the folders have no type errors; `tsc` prints the ones it finds. */
async function typecheck(folders: string[]): Promise<boolean> {
  const prefix = $.path(tmpdir()).join("typecheck-");
  const dir = $.path(await mkdtemp(prefix.toString()));
  try {
    const scripts = (await Promise.all(folders.map(readScripts))).flat();
    if (scripts.length === 0) {
      throw new Error(`no TypeScript files in ${folders.join(", ")}.`);
    }
    // One script after another, so that two versions of one package name the
    // same file in every run.
    const packages: Record<string, string> = { ...TOOLS };
    const copies = scripts.map(({ file, code }) => ({
      file,
      code: withPlainImports(code, file, packages),
    }));
    await allDone([
      install(dir, packages),
      dir.join("tsconfig.json").writeJson({
        compilerOptions: COMPILER_OPTIONS,
        include: folders,
      }),
      ...copies.map((copy) => writeCopy(dir, copy)),
    ]);
    const { code } = await $`bun run --silent tsc --pretty false`
      .cwd(dir)
      .noThrow();
    return code === 0;
  } finally {
    await dir.remove({ recursive: true });
  }
}

/** The TypeScript files of a folder of the repository, read all at once. */
async function readScripts(folder: string): Promise<Script[]> {
  const glob = new Bun.Glob(`${folder}/**/*.ts`);
  const files = await Array.fromAsync(glob.scan(ROOT.toString()));
  return Promise.all(files.sort().map(readScript));
}

async function readScript(file: string): Promise<Script> {
  return { file, code: await ROOT.join(file).readText() };
}

/**
 * `code` with its versioned imports made plain: "dax-sh@0.44.1" becomes
 * "dax-sh". Each package's version goes into `packages`; a second version of
 * one package is an error that names `file`.
 */
function withPlainImports(
  code: string,
  file: string,
  packages: Record<string, string>,
): string {
  return code.replace(
    VERSIONED_IMPORT,
    (_, name: string, version: string, path: string) => {
      const known = packages[name];
      if (known && known !== version) {
        throw new Error(
          `${file}: ${name} is ${known} elsewhere, not ${version}.`,
        );
      }
      packages[name] = version;
      return `"${name}${path}"`;
    },
  );
}

/** Installs the packages in the copy, each at the version the scripts name. */
async function install(
  dir: Path,
  packages: Record<string, string>,
): Promise<void> {
  await dir.join("package.json").writeJson({
    private: true,
    dependencies: packages,
  });
  await $`bun install --silent`.cwd(dir);
}

async function writeCopy(dir: Path, { file, code }: Script): Promise<void> {
  const copy = dir.join(file);
  await copy.parentOrThrow().mkdir();
  await copy.writeText(code);
}

/**
 * Waits for every step, also after one has failed, so that nothing still
 * writes into the temporary folder when it is removed. Then fails with the
 * first failure.
 */
async function allDone(steps: Promise<unknown>[]): Promise<void> {
  for (const step of await Promise.allSettled(steps)) {
    if (step.status === "rejected") throw step.reason;
  }
}

try {
  const folders = Bun.argv.slice(2);
  if (folders.some((folder) => folder.startsWith("-"))) {
    console.log("Usage: bun docs/seeded/scripting/typecheck.ts [folder...]");
    process.exit(folders.includes("--help") || folders.includes("-h") ? 0 : 1);
  }
  if (!(await typecheck(folders.length > 0 ? folders : ["scripts"]))) {
    process.exit(1);
  }
  console.log("No type errors.");
} catch (error) {
  console.error(`Error: ${(error as Error).message}`);
  process.exit(1);
}
