// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";

import { LIMITS, checkList, checkText, checkUrl, checkYear } from "../convex/lib/limits.js";

test("checkText rejects over-long values", () => {
  checkText("Name", "x".repeat(LIMITS.short), LIMITS.short);
  assert.throws(() => checkText("Name", "x".repeat(LIMITS.short + 1), LIMITS.short), /too long/);
});

test("checkList caps item count and item length", () => {
  checkList("skills", Array(LIMITS.listItems).fill("React"));
  assert.throws(() => checkList("skills", Array(LIMITS.listItems + 1).fill("React")), /Too many/);
  assert.throws(() => checkList("skills", ["x".repeat(LIMITS.listItem + 1)]), /too long/);
});

test("checkYear allows only whole, plausible years", () => {
  checkYear("Start year", 2024);
  for (const bad of [24, 2024.5, 99999, NaN]) assert.throws(() => checkYear("Start year", bad), /year/);
});

test("checkUrl allows only web links (or empty)", () => {
  checkUrl("Link", "https://github.com/someone");
  checkUrl("Link", "http://example.com");
  checkUrl("Link", "");
  assert.throws(() => checkUrl("Link", "javascript:alert(1)"), /http/);
  assert.throws(() => checkUrl("Link", "data:text/html,hi"), /http/);
});
