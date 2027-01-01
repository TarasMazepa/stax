#!/usr/bin/env bun
// Read tolooks.md selectively: list items with their tags, show chosen items, count tags.
// Seeded from repository-seed (docs/seeded/tolooks/readme.md); propose changes there.

import $ from "dax-sh@0.44.1";

const USAGE = `Usage: bun docs/seeded/tolooks/tolooks.ts <command>

Commands:
  index [tag...]  One line per item: number, state, title, tags.
                  With tags, only items carrying any of them.
  show <n>...     Full text of the given items.
  tags            Every tag with its item count.`;

// This file lives at <root>/docs/seeded/tolooks/tolooks.ts.
const FILE = $.path(import.meta.dirname).join("..", "..", "..", "tolooks.md");

const ITEM = /^- \[([ x])\] \*\*(\d+)\.\s+(.+?)\*\*/;
const TAGS = /^ {2}- \*\*Tags\*\*:(.*)$/;

type Item = {
  id: string;
  done: boolean;
  title: string;
  tags: string[];
  text: string;
};

function parseItems(markdown: string): Item[] {
  const items: Item[] = [];
  for (const block of markdown.split(/\n(?=\S)/)) {
    const head = block.match(ITEM);
    if (!head) continue;
    const [, state, number, title] = head;
    const tagLine = block.split("\n")[1]?.match(TAGS);
    items.push({
      id: number,
      done: state === "x",
      title,
      tags: tagLine
        ? tagLine[1]
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        : [],
      text: block.trimEnd(),
    });
  }
  return items;
}

const [command, ...args] = Bun.argv.slice(2);
const items = parseItems(FILE.readTextSync());

if (command === "index") {
  for (const item of items) {
    if (args.length > 0 && !item.tags.some((tag) => args.includes(tag)))
      continue;
    const tags = item.tags.length > 0 ? ` | ${item.tags.join(", ")}` : "";
    console.log(`${item.id} [${item.done ? "x" : " "}] ${item.title}${tags}`);
  }
} else if (command === "show") {
  console.log(
    items
      .filter((item) => args.includes(item.id))
      .map((item) => item.text)
      .join("\n\n"),
  );
} else if (command === "tags") {
  const counts = new Map<string, number>();
  for (const tag of items.flatMap((item) => item.tags))
    counts.set(tag, (counts.get(tag) ?? 0) + 1);
  for (const [tag, count] of [...counts].sort((a, b) => b[1] - a[1]))
    console.log(`${count} ${tag}`);
} else {
  console.error(USAGE);
  process.exit(2);
}
