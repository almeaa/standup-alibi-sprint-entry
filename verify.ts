import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { entry } from "./line.ts";

const mainPath = resolve(fileURLToPath(new URL(".", import.meta.url)), "main.ts");
const runMain = (cwd?: string) => {
  const result = spawnSync(process.execPath, [mainPath], { cwd, encoding: "utf8" });
  assert.equal(result.status, 0, `main.ts failed: ${result.stderr}`);
};

runMain();
const firstBytes = await readFile("/output/entry.txt");
const firstHash = createHash("sha256").update(firstBytes).digest("hex");

runMain();
const secondBytes = await readFile("/output/entry.txt");
const sha256 = createHash("sha256").update(secondBytes).digest("hex");
assert.equal(sha256, firstHash, "output hash must be identical across runs");

runMain("/");
const bytes = await readFile("/output/entry.txt");
const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
const characterCount = Array.from(text).length;

assert.ok(characterCount >= 1 && characterCount <= 180, "Unicode code point count must be between 1 and 180");
assert.ok(!/[\r\n]/u.test(text), "entry must be a single line");
assert.ok(text.endsWith("."), "entry must end with a full stop");
assert.equal((text.match(/\./gu) ?? []).length, 1, "entry must contain exactly one full stop");
assert.ok(text.trim().length > 0, "entry must not be only whitespace");
assert.ok(bytes.length === 0 || bytes[bytes.length - 1] !== 0x0a, "entry must not have a trailing newline");
assert.equal(text, entry, "written entry must match the entry constant");

console.log(`PASS (${characterCount} characters)`);
console.log(`SHA-256: ${sha256}`);
