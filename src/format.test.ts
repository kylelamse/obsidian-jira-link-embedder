import { test } from "node:test";
import assert from "node:assert/strict";
import { parseIssueKey, formatLink } from "./format.ts";

test("parses plain keys", () => {
  assert.equal(parseIssueKey("AGILE-2345"), "AGILE-2345");
  assert.equal(parseIssueKey("  agile-1\n"), "AGILE-1");
});

test("rejects non-keys", () => {
  for (const s of ["", "AGILE", "2345", "AGILE-", "see AGILE-1", "A-1", "AGILE-1 AGILE-2", "https://x/AGILE-1"]) {
    assert.equal(parseIssueKey(s), null, s);
  }
});

test("formats with template", () => {
  assert.equal(
    formatLink("AGILE-2345", "https://acme.atlassian.net/browse/{key}"),
    "[AGILE-2345](https://acme.atlassian.net/browse/AGILE-2345)"
  );
});

test("formats with bare base URL", () => {
  assert.equal(formatLink("AGILE-2345", "https://jira.acme.com/"), "[AGILE-2345](https://jira.acme.com/AGILE-2345)");
});

import { linkKeysInText } from "./format.ts";
const T = "https://x.io/browse/{key}";

test("links keys inside text", () => {
  assert.equal(linkKeysInText("Fix AGILE-1 and OPS-22.", T), "Fix [AGILE-1](https://x.io/browse/AGILE-1) and [OPS-22](https://x.io/browse/OPS-22).");
});

test("skips existing links, urls, code", () => {
  const s = "[AGILE-1](https://a/AGILE-1) https://a/browse/AGILE-2 `AGILE-3`";
  assert.equal(linkKeysInText(s, T), s);
});

test("respects project allowlist", () => {
  assert.equal(linkKeysInText("UTF-8 AGILE-5", T, ["agile"]), "UTF-8 [AGILE-5](https://x.io/browse/AGILE-5)");
});

import { keyBeforeCursor } from "./format.ts";

test("typing: detects key before cursor", () => {
  assert.deepEqual(keyBeforeCursor("see AGILE-12"), { start: 4, key: "AGILE-12" });
  assert.deepEqual(keyBeforeCursor("(OPS-3"), { start: 1, key: "OPS-3" });
});

test("typing: ignores code, links, urls, lowercase, partial words", () => {
  for (const s of ["`AGILE-1", "[AGILE-1", "[x](AGILE-1", "https://a/b?id=AGILE-1", "xAGILE-1", "agile-1", "see AGILE-", "a/AGILE-1"]) {
    assert.equal(keyBeforeCursor(s), null, s);
  }
});

test("typing: respects allowlist", () => {
  assert.equal(keyBeforeCursor("UTF-8", ["AGILE"]), null);
  assert.equal(keyBeforeCursor("AGILE-8", ["agile"])?.key, "AGILE-8");
});
