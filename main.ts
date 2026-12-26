// Boost ledger for the 2026-12-27 make.fun X round.
// Reads POSTS.json beside this file, checks every recorded post URL,
// and prints a short ledger. Node 22 standard library only, no network.
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const raw = readFileSync(join(here, "POSTS.json"), "utf8");
const data = JSON.parse(raw) as { posts?: unknown };

if (!Array.isArray(data.posts)) {
  console.error("POSTS.json must hold a posts list");
  process.exit(1);
}

const seen = new Set<string>();
const pattern = /^https:\/\/x\.com\/SchroederRosaw\/status\/(\d+)$/;

for (const entry of data.posts) {
  if (typeof entry !== "string") {
    console.error("every post entry must be a string URL");
    process.exit(1);
  }
  const match = pattern.exec(entry);
  if (!match) {
    console.error(`unexpected post URL shape: ${entry}`);
    process.exit(1);
  }
  if (seen.has(match[1])) {
    console.error(`duplicate post id: ${match[1]}`);
    process.exit(1);
  }
  seen.add(match[1]);
}

console.log(`boost ledger: ${seen.size} post(s) recorded`);
for (const id of seen) {
  console.log(`- status ${id}`);
}
if (seen.size === 0) {
  console.log("no posts yet; the ledger fills as each boost goes out");
} else if (seen.size < 4) {
  console.log(`round in progress: ${4 - seen.size} slot(s) still open`);
} else {
  console.log("round complete: all four boost slots are filled");
}
