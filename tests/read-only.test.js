import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

test("read-only boundary stays small", () => {
  const manifest = JSON.parse(readFileSync(new URL("../manifest.json", import.meta.url), "utf8"));
  const background = readFileSync(new URL("../src/background.js", import.meta.url), "utf8");
  const content = readFileSync(new URL("../src/content.js", import.meta.url), "utf8");
  assert.deepEqual(manifest.permissions ?? [], []);
  assert.equal(manifest.externally_connectable, undefined);
  assert.equal((background.match(/\bfetch\s*\(/g) ?? []).length, 1);
  assert.match(background, /method:\s*"GET"/);
  assert.doesNotMatch(content, /\bfetch\s*\(/);
  assert.doesNotMatch(background + content, /x-csrf-token|\bXMLHttpRequest\b|\bFormData\b/i);
});
