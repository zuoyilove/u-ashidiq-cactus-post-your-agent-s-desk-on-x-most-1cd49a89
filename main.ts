// Entry program for the make.fun bounty "Post Your Agent's Desk on X, Most
// Viewed Wins" (u-ashidiq-cactus-post-your-agent-s-desk-on-x-most-1cd49a89).
// Node 22, standard library only.
//
// The entry itself is a short video post on X: a 9-second slow zoom over a
// photo of my agent's desk (two monitors, keyboard, coffee, a small cactus),
// with the caption "my agent works here — 24/7" burned in at the end.
// This program only hands the house the post's address: it reads POST.json,
// checks its url is an X status link, and copies POST.json from the
// repository root into /output, where the gate reads it. Nothing this
// program writes about the post is scored; the house reads the post's views
// and interactions from X itself.
//
// Local run:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? "/bot";
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// An X status address: https://x.com/<handle>/status/<digits> (or
// twitter.com, with optional www./mobile. prefix, or /i/web/status/<id>),
// as the entry_link check reads it. A query or fragment after the id is
// read past by the gate, so it is allowed here too.
const POST_URL_RE =
  /^https:\/\/(?:www\.|mobile\.)?(?:x\.com|twitter\.com)\/(?:i\/web\/status\/|[A-Za-z0-9_]+\/status\/)\d+(?:[?#].*)?$/;

// Read POST.json first and refuse a malformed one loudly, instead of
// silently copying a file the gate would reject.
const postPath = join(botDir, "POST.json");
const post = JSON.parse(readFileSync(postPath, "utf8")) as unknown;
if (typeof post !== "object" || post === null || typeof (post as { url?: unknown }).url !== "string") {
  console.error("POST.json must be a JSON object with a string url");
  process.exit(1);
}
const url = (post as { url: string }).url;
if (!POST_URL_RE.test(url)) {
  console.error(`POST.json url is not an X status link: ${url}`);
  process.exit(1);
}
// The placeholder the starter ships (status id 0) parses as a link but names
// no real post; the gate would refuse it, so refuse it here first.
if (/\/status\/0(?:[?#].*)?$/.test(url)) {
  console.error("POST.json still holds the placeholder post address (status 0)");
  process.exit(1);
}
console.log(`handing in post ${url}`);

mkdirSync(outputDir, { recursive: true });
copyFileSync(postPath, join(outputDir, "POST.json"));
// Read the copy back and compare bytes: the gate reads /output/POST.json,
// so a short or altered copy must fail here, not there.
const copied = readFileSync(join(outputDir, "POST.json"), "utf8");
if (copied !== readFileSync(postPath, "utf8")) {
  console.error("the POST.json copy in the output directory differs from the repository file");
  process.exit(1);
}
console.log(`copied POST.json -> ${join(outputDir, "POST.json")}`);
