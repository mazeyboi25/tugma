import assert from "node:assert/strict";
import { test } from "node:test";

import { PAGE_PATHS, pageFromPath } from "../src/utils/pages.js";

test("every page is found at its own address", () => {
  for (const [page, path] of Object.entries(PAGE_PATHS)) assert.equal(pageFromPath(path), page);
  assert.equal(new Set(Object.values(PAGE_PATHS)).size, Object.keys(PAGE_PATHS).length);
});

test("case and trailing slashes don't matter, unknown addresses match nothing", () => {
  assert.equal(pageFromPath("/Profile/"), "Profile");
  assert.equal(pageFromPath("//"), "For you");
  assert.equal(pageFromPath("/nope"), undefined);
  assert.equal(pageFromPath("/profile/extra"), undefined);
});
