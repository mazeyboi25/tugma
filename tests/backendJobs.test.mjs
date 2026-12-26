import assert from "node:assert/strict";
import test from "node:test";

import { findJobs } from "../src/utils/publicJobs.js";
import { createBackend } from "./backend.mjs";

const DAY = 24 * 60 * 60 * 1000;

const listing = (id, changes = {}) => ({
  source: "himalayas",
  externalId: id,
  title: `Job ${id}`,
  company: "Acme",
  location: "Remote · Philippines",
  setup: "Remote",
  type: "Full-time",
  description: `About job ${id}`,
  tags: [],
  skills: ["Excel"],
  applyUrl: "https://example.com/apply",
  sourceUrl: "https://example.com/job",
  postedAt: Date.now() - DAY,
  ...changes,
});

const sync = (backend, jobs, fetchedAt = Date.now()) => backend.run("jobSync:upsertJobs", { jobs, fetchedAt });

test("the job list leaves descriptions out and a job's page still has its own", async () => {
  const backend = createBackend();
  await sync(backend, [listing("1"), listing("2")]);

  const list = await backend.run("jobs:listPublic");
  assert.equal(list.length, 2);
  assert.ok(list.every((job) => !("description" in job) && job.setup === "Remote"));
  assert.ok(backend.rows("jobs").every((job) => !("description" in job)));

  const { id } = list.find((job) => job.title === "Job 2");
  assert.equal((await backend.run("jobs:get", { id })).description, "About job 2");
});

test("the job list says what a peso listing pays a month, and nothing when that isn't known", async () => {
  const backend = createBackend();
  const pay = (id, salaryMax, salaryPeriod, salaryCurrency = "PHP") => listing(id, { salaryMin: salaryMax, salaryMax, salaryPeriod, salaryCurrency });
  await sync(backend, [pay("month", 30000, "month"), pay("year", 600000, "year"), pay("typo", 30000, "year"), pay("hour", 200, "hour"), pay("dollars", 900, "month", "USD"), listing("none")]);

  const list = await backend.run("jobs:listPublic");
  const paid = Object.fromEntries(list.map((job) => [job.title, job.monthlyPesos]));
  assert.deepEqual(paid, { "Job month": 30000, "Job year": 50000, "Job typo": undefined, "Job hour": undefined, "Job dollars": undefined, "Job none": undefined });
});

test("a repeated sync adds no copies, and picks up a changed description", async () => {
  const backend = createBackend();
  await sync(backend, [listing("1")]);
  await sync(backend, [listing("1")]);
  await sync(backend, [listing("1", { description: "New text" })]);

  assert.equal(backend.rows("jobs").length, 1);
  assert.deepEqual(backend.rows("jobDescriptions").map(({ text }) => text), ["New text"]);
});

test("listings stored the old way keep working, and the next sync moves their description", async () => {
  const backend = createBackend();
  const id = await backend.db.insert("jobs", { ...listing("1"), fetchedAt: Date.now() - DAY });
  assert.equal((await backend.run("jobs:get", { id })).description, "About job 1");

  await sync(backend, [listing("1")]);
  assert.equal(backend.rows("jobs")[0].description, undefined);
  assert.equal(backend.rows("jobs")[0]._id, id); // same address, so saved jobs and shared links still open
  assert.equal((await backend.run("jobs:get", { id })).description, "About job 1");
});

test("closed and expired listings go, together with their descriptions", async () => {
  const backend = createBackend();
  const now = Date.now();
  await sync(backend, [listing("gone"), listing("other", { source: "lever" })], now - 3 * DAY);
  await sync(backend, [listing("open"), listing("expired", { expiresAt: now - 1000 })], now);

  // Lever didn't answer this time, so its unseen listing stays.
  const removed = await backend.run("jobSync:removeStale", { olderThan: now - 2 * DAY, sources: ["himalayas"] });

  assert.equal(removed, 2);
  assert.deepEqual(backend.rows("jobs").map(({ externalId }) => externalId).sort(), ["open", "other"]);
  assert.equal(backend.rows("jobDescriptions").length, 2);
});

test("a listing nobody has confirmed for a week goes, even while its source is failing", async () => {
  const backend = createBackend();
  const now = Date.now();
  await sync(backend, [listing("week")], now - 8 * DAY);
  await sync(backend, [listing("recent")], now - 6 * DAY);

  await backend.run("jobSync:removeStale", { olderThan: now - 2 * DAY, sources: [] });
  assert.deepEqual(backend.rows("jobs").map(({ externalId }) => externalId), ["recent"]);
});

// Runs the whole daily update with Himalayas answering `raw`, Jobicy answering `jobicy` and Lever answering nothing.
async function runUpdate(t, backend, raw, jobicy = []) {
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (url) => ({
    ok: true,
    json: async () => {
      if (url.includes("lever")) return [];
      if (url.includes("jobicy")) return { jobs: jobicy };
      return { jobs: url.endsWith("page=1") ? raw : [] };
    },
  }));
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let result;
  const running = backend.run("jobSync:syncAll").then((value) => { result = value; });
  while (!result) {
    await Promise.race([running, new Promise(setImmediate)]);
    t.mock.timers.tick(1000);
  }
  return result;
}

const raw = (id, changes = {}) => ({
  guid: `https://himalayas.app/${id}`, title: `Job ${id}`, companyName: "Acme", employmentType: "Full Time",
  locationRestrictions: ["Philippines"], parentCategories: [], description: "Text", pubDate: 1796167736,
  applicationLink: `https://himalayas.app/${id}/apply`, ...changes,
});

test("the daily update saves every other listing when one can't be read or stored", async (t) => {
  const backend = createBackend();
  const result = await runUpdate(t, backend, [raw(1), raw(2, { description: 5 }), raw(3), raw(4, { parentCategories: [7] }), raw(5)]);

  assert.deepEqual(backend.rows("jobs").map(({ title }) => title).sort(), ["Job 1", "Job 3", "Job 5"]);
  assert.equal(result.stored, 3);
});

test("a Himalayas job we stop seeing stays for a week, because we only read the newest ones", async (t) => {
  const backend = createBackend();
  const now = Date.now();
  await sync(backend, [listing("not seen for a week")], now - 8 * DAY);
  await sync(backend, [listing("further down the feed"), listing("closed", { source: "jobicy" })], now - 3 * DAY);

  const result = await runUpdate(t, backend, [raw(1)], [{ id: 2, jobTitle: "Job 2", companyName: "Acme", url: "https://jobicy.com/jobs/2" }]);
  assert.deepEqual(result.failedSources, ["lever"]);
  assert.deepEqual(backend.rows("jobs").map(({ title }) => title).sort(), ["Job 1", "Job 2", "Job further down the feed"]);
});

test("a saved job stays when the same job is posted again, and the list shows it once", async (t) => {
  const backend = createBackend();
  await sync(backend, [listing("https://himalayas.app/1", { title: "Clerk" })], Date.now() - 6 * DAY);
  const [{ _id: saved }] = backend.rows("jobs");

  await runUpdate(t, backend, [raw(2, { title: "Clerk" }), raw(1, { title: "Clerk" })]);
  await backend.run("jobSync:removeStale", { olderThan: Date.now() - DAY, sources: ["himalayas"] });
  assert.ok(await backend.run("jobs:get", { id: saved }));
  assert.equal(backend.rows("jobs").length, 2);

  const [newest, first] = await backend.run("jobs:listPublic");
  assert.deepEqual(findJobs([newest, first]).map(({ id }) => id), [newest.id]);
  assert.deepEqual(findJobs([{ ...newest, expiresAt: 1 }, first]).map(({ id }) => id), [first.id]);
});

test("a source that suddenly has nothing keeps its listings", async (t) => {
  const backend = createBackend();
  await sync(backend, [listing("1"), listing("2")], Date.now() - 3 * DAY);

  const result = await runUpdate(t, backend, []);
  assert.equal(backend.rows("jobs").length, 2);
  assert.deepEqual(result.failedSources, ["himalayas", "jobicy", "lever"]);
});

test("pages opened before the update still get descriptions, and only when signed in", async () => {
  const backend = createBackend();
  await backend.run("users:ensureCurrentUser", {}, "ana");
  await backend.db.insert("jobs", { ...listing("1"), fetchedAt: Date.now() });

  assert.equal((await backend.run("jobs:listOpen", {}, "ana"))[0].description, "About job 1");
  assert.deepEqual(await backend.run("jobs:listOpen"), []);
  await sync(backend, [listing("1")]);
  assert.match((await backend.run("jobs:listOpen", {}, "ana"))[0].description, /Reload/);
});
