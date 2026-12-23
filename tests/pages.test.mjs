import assert from "node:assert/strict";
import { test } from "node:test";

import { jobIdFromPath, PAGE_PATHS, pageFromPath } from "../src/utils/pages.js";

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

test("a job's address carries its id and opens Discover once signed in", () => {
  assert.equal(jobIdFromPath("/jobs/k979Abc/"), "k979Abc");
  assert.equal(pageFromPath("/jobs/k979abc"), "Discover");
  for (const path of ["/jobs", "/jobs/", "/jobs/a/b", "/"]) assert.equal(jobIdFromPath(path), undefined);
});
