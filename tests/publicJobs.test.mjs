import assert from "node:assert/strict";
import { test } from "node:test";

import { findJobs } from "../src/utils/publicJobs.js";

const jobs = [
  { title: "CPA Accountant", company: "RecruitGo", type: "Full-time", tags: ["Finance & Accounting"], skills: ["Xero"] },
  { title: "Support Agent", company: "Acme", type: "Part-time", location: "On-site · Cebu City, Philippines", tags: ["Customer Service"], skills: ["CRM"], expiresAt: 2000 },
  { title: "Untagged role", company: "Acme", type: "Contract", tags: [], skills: [] },
];
const titles = (filters, now = 1000) => findJobs(jobs, filters, now).map((job) => job.title);

test("search needs every word, in any order and any part of the listing", () => {
  assert.deepEqual(titles({ query: "  xero ACCOUNTANT " }), ["CPA Accountant"]);
  assert.deepEqual(titles({ query: "accountant acme" }), []);
  assert.deepEqual(titles({ query: "cebu" }), ["Support Agent"]);
  assert.equal(titles({}).length, 3);
});

test("a field matches each source's own tag names", () => {
  assert.deepEqual(titles({ field: "Finance" }), ["CPA Accountant"]);
  assert.deepEqual(titles({ field: "Customer service", query: "part-time" }), ["Support Agent"]);
});

test("search ignores accents and hyphens", () => {
  const job = { ...jobs[2], location: "On-site · Parañaque" };
  assert.equal(findJobs([job], { query: "onsite paranaque" }).length, 1);
  assert.equal(findJobs([job], { query: "on-site Parañaque" }).length, 1);
});

test("a field also matches the job title", () => {
  assert.equal(findJobs([{ ...jobs[2], title: "Sales Associate" }], { field: "Sales" }).length, 1);
});

test("expired jobs are hidden", () => {
  assert.deepEqual(titles({ query: "acme" }, 2000), ["Untagged role"]);
});
