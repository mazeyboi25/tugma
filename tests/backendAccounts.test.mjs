import assert from "node:assert/strict";
import test from "node:test";
import { S3Client } from "@aws-sdk/client-s3";

import { LIMITS } from "../convex/lib/limits.js";
import schema from "../convex/schema.js";
import { createBackend } from "./backend.mjs";

// Links are signed on this computer; nothing below reaches a real bucket.
Object.assign(process.env, { AWS_REGION: "ap-southeast-1", AWS_S3_RESUME_BUCKET: "test", AWS_ACCESS_KEY_ID: "test", AWS_SECRET_ACCESS_KEY: "test" });

const PDF = { fileName: "cv.pdf", mimeType: "application/pdf", sizeBytes: 1000 };
const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;

async function twoPeople() {
  const backend = createBackend();
  for (const person of ["ana", "ben"]) {
    await backend.run("users:ensureCurrentUser", {}, person);
    await backend.run("profiles:ensureCurrentProfile", {}, person);
  }
  await backend.run("jobSync:upsertJobs", {
    fetchedAt: Date.now(),
    jobs: [{
      source: "lever", externalId: "1", title: "Support agent", company: "Acme", location: "Cebu City, Philippines",
      setup: "On-site", type: "Full-time", description: "Answer calls", tags: [], skills: ["Customer service", "Excel"],
      applyUrl: "https://example.com/apply", sourceUrl: "https://example.com/job", postedAt: Date.now(),
    }],
  });
  const [{ id: jobId }] = await backend.run("jobs:listPublic");
  return { backend, jobId };
}

test("signed-out callers read nothing personal and can't change anything", async () => {
  const { backend, jobId } = await twoPeople();

  for (const query of ["users:current", "profiles:current", "resumes:current"]) assert.equal(await backend.run(query), null);
  for (const query of ["savedJobs:current", "applications:current", "jobs:listSaved"]) assert.deepEqual(await backend.run(query), []);

  await assert.rejects(backend.run("profiles:addSkill", { skill: "Excel" }), /Not authenticated/);
  await assert.rejects(backend.run("savedJobs:toggle", { jobId }), /Not authenticated/);
  await assert.rejects(backend.run("applications:submit", { jobId }), /Not authenticated/);
});

test("one person's profile, saved jobs and applications stay out of another's reach", async () => {
  const { backend, jobId } = await twoPeople();
  await backend.run("profiles:addSkill", { skill: "MS Excel" }, "ana");
  await backend.run("savedJobs:toggle", { jobId }, "ana");
  const applicationId = await backend.run("applications:submit", { jobId }, "ana");

  assert.deepEqual((await backend.run("profiles:current", {}, "ben")).skills, []);
  assert.deepEqual(await backend.run("savedJobs:current", {}, "ben"), []);
  assert.deepEqual(await backend.run("applications:current", {}, "ben"), []);
  await assert.rejects(backend.run("applications:update", { applicationId, notes: "hi" }, "ben"), /not found/);
  await assert.rejects(backend.run("applications:withdraw", { applicationId }, "ben"), /Not authorized/);

  const [mine] = await backend.run("applications:current", {}, "ana");
  assert.equal(mine.status, "Applied");
});

test("nobody can open or delete another person's resume", async () => {
  const { backend } = await twoPeople();
  const { storageKey } = await backend.run("resumeStorage:createUploadUrl", PDF, "ana");

  for (const who of ["ben", undefined]) {
    await assert.rejects(backend.run("resumeStorage:createDownloadUrl", { storageKey }, who), /Not auth/);
    await assert.rejects(backend.run("resumeStorage:deleteResume", { storageKey }, who), /Not auth/);
  }
  assert.ok((await backend.run("resumeStorage:createDownloadUrl", { storageKey }, "ana")).downloadUrl);
});

test("resume links don't carry a checksum of an empty file", async () => {
  const { backend } = await twoPeople();
  const { uploadUrl } = await backend.run("resumeStorage:createUploadUrl", PDF, "ana");
  assert.doesNotMatch(uploadUrl, /checksum/i);
});

test("one person can upload and read only so many resumes a day", async (t) => {
  const { backend } = await twoPeople();
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2027, 0, 1, 1) });

  for (const claim of [
    () => backend.run("resumeStorage:createUploadUrl", PDF, "ana"),
    () => backend.run("resumes:claimReadSlot", { clerkId: "ana" }),
  ]) {
    await claim();
    await assert.rejects(claim(), /wait/);
    for (let i = 1; i < 10; i++) {
      t.mock.timers.tick(MINUTE);
      await claim();
    }
    t.mock.timers.tick(MINUTE);
    await assert.rejects(claim(), /at most/);
    t.mock.timers.tick(DAY);
    await claim();
  }
});

test("reading a resume counts, whichever part of Tugma asks for it", async (t) => {
  const { backend } = await twoPeople();
  const { storageKey } = await backend.run("resumeStorage:createUploadUrl", PDF, "ana");
  await backend.run("resumes:saveMetadata", { ...PDF, storageKey }, "ana");
  t.mock.method(console, "error", () => {});
  t.mock.method(S3Client.prototype, "send", async () => ({ ContentLength: 3, Body: { transformToByteArray: async () => new Uint8Array(3) } }));

  assert.deepEqual(await backend.run("resumeStorage:findSkills", {}, "ana"), { readable: false, skills: [] });
  await assert.rejects(backend.run("resumeStorage:findSkills", {}, "ana"), /wait/);
});

test("replacing a resume keeps the old file's address, once", async () => {
  const { backend } = await twoPeople();
  const ana = (await backend.db.query("users").collect()).find((user) => user.clerkId === "ana");
  const save = (storageKey) => backend.run("resumes:saveMetadata", { ...PDF, storageKey }, "ana");
  await backend.db.insert("resumes", { userId: ana._id, ...PDF, storageKey: "resumes/ana/old.pdf", createdAt: 0, updatedAt: 0 });
  await backend.db.insert("resumeFiles", { userId: ana._id, storageKey: "resumes/ana/new.pdf" }); // as an upload does

  for (const key of ["resumes/ana/new.pdf", "resumes/ana/old.pdf", "resumes/ana/new.pdf"]) await save(key);
  assert.deepEqual((await backend.db.query("resumeFiles").collect()).map((file) => file.storageKey), ["resumes/ana/new.pdf", "resumes/ana/old.pdf"]);
});

test("only a file Tugma gave an address to can be recorded as a resume", async () => {
  const { backend } = await twoPeople();
  const { storageKey } = await backend.run("resumeStorage:createUploadUrl", PDF, "ana");
  const save = (key, who) => backend.run("resumes:saveMetadata", { ...PDF, storageKey: key }, who);

  await assert.rejects(save("resumes/ana/made-up.pdf", "ana"), /Upload the file first/);
  await assert.rejects(save(storageKey, "ben"), /Upload the file first/);
  await save(storageKey, "ana");
  assert.equal(backend.rows("resumeFiles").length, 1);
});

test("the resume improver stops at the free trial's limit", async (t) => {
  const { backend } = await twoPeople();
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2027, 0, 1) });
  const claim = () => backend.run("improver:claimRun", { clerkId: "ana" });

  assert.deepEqual([await claim(), await claim()], ["ok", "wait"]);
  let started = 1;
  for (let i = 0; i < 20; i++) {
    t.mock.timers.tick(MINUTE);
    if (await claim() === "ok") started++;
  }
  assert.equal(started, 5);
});

// A valid value for any field, so new tables and fields are covered without changing the test.
function sample(type) {
  return {
    id: () => `${type.tableName}:0`, string: () => "x", number: () => 1, boolean: () => true, null: () => null, any: () => null,
    literal: () => type.value, array: () => [], union: () => sample(type.value[0]),
    object: () => Object.fromEntries(Object.entries(type.value).filter(([, { optional }]) => !optional).map(([key, { fieldType }]) => [key, sample(fieldType)])),
  }[type.type]();
}

test("deleting an account removes everything of that person's and nothing of anyone else's", async (t) => {
  const { backend } = await twoPeople();
  const [ana, ben] = backend.rows("users");
  const personal = Object.keys(schema.tables).filter((table) => schema.tables[table].validator.json.value.userId);
  for (const { _id: userId, clerkId } of [ana, ben]) {
    for (const table of personal) {
      const row = { ...sample(schema.tables[table].validator.json), userId };
      if (/resume/i.test(table)) row.storageKey = `resumes/${clerkId}/${table}.pdf`;
      await backend.db.insert(table, row);
    }
  }
  // The key saved with a resume comes from the browser, so it could name someone else's file.
  await backend.db.insert("resumeFiles", { userId: ana._id, storageKey: "resumes/ben/resumes.pdf" });
  const bens = () => JSON.stringify(personal.map((table) => backend.rows(table).filter(({ userId }) => userId === ben._id)));
  const before = bens();

  const deleted = [];
  let failing = true;
  t.mock.method(S3Client.prototype, "send", async ({ input }) => {
    if (failing) throw new Error("S3 is down");
    deleted.push(input.Key);
  });

  await assert.rejects(backend.run("resumeStorage:deleteAccountData"), /Not authenticated/);
  await assert.rejects(backend.run("resumeStorage:deleteAccountData", {}, "ana"), /S3 is down/);
  assert.equal(backend.rows("users").length, 2, "still there to try again");

  failing = false;
  await backend.run("resumeStorage:deleteAccountData", {}, "ana");
  await backend.run("resumeStorage:deleteAccountData", {}, "ana"); // trying again is harmless

  assert.deepEqual(deleted.sort(), ["resumes/ana/resumeFiles.pdf", "resumes/ana/resumes.pdf"]);
  assert.equal(backend.scheduled.length, 1, "an upload still running is cleared later");
  await backend.run(...backend.scheduled[0]);
  assert.equal(deleted.length, 4);
  assert.deepEqual(backend.rows("users").map(({ clerkId }) => clerkId), ["ben"]);
  for (const table of personal) assert.ok(backend.rows(table).every(({ userId }) => userId === ben._id), table);
  assert.equal(bens(), before);
});

test("deleting an account doesn't reset its limits, and they are forgotten within 30 days", async (t) => {
  const { backend } = await twoPeople();
  t.mock.timers.enable({ apis: ["Date"], now: Date.UTC(2027, 0, 1, 1) });
  t.mock.method(S3Client.prototype, "send", async () => {});
  const upload = () => backend.run("resumeStorage:createUploadUrl", PDF, "ana");
  const improve = () => backend.run("improver:claimRun", { clerkId: "ana" });
  await backend.run("resumes:claimReadSlot", { clerkId: "ana" });
  const restart = async () => {
    await backend.run("resumeStorage:deleteAccountData", {}, "ana");
    await backend.run("users:ensureCurrentUser", {}, "ana");
  };

  for (let i = 0; i < 10; i++) {
    await upload();
    if (i < 5) assert.equal(await improve(), "ok");
    await restart();
    t.mock.timers.tick(MINUTE);
  }
  await assert.rejects(upload(), /at most 10/);
  assert.equal(await improve(), "ended");
  assert.equal(backend.rows("users").find(({ clerkId }) => clerkId === "ana").resumeReads.count, 1);
  assert.equal(backend.rows("usedLimits").length, 0, "back on the account");

  await backend.run("resumeStorage:deleteAccountData", {}, "ana");
  const [kept] = backend.rows("usedLimits");
  assert.ok(!("name" in kept) && !("email" in kept));

  t.mock.timers.tick(28 * DAY);
  await backend.run("users:forgetLimits");
  assert.equal(backend.rows("usedLimits").length, 1);
  t.mock.timers.tick(2 * DAY - MINUTE);
  await backend.run("users:forgetLimits");
  assert.equal(backend.rows("usedLimits").length, 0);
});

test("several skills can be added at once, without repeats, within the limits", async () => {
  const { backend } = await twoPeople();
  const skills = async () => (await backend.run("profiles:current", {}, "ana")).skills;

  await backend.run("profiles:addSkill", { skill: "Excel, data entry" }, "ana");
  await backend.run("profiles:addSkill", { skill: "excel, Canva, " }, "ana");
  assert.deepEqual(await skills(), ["Excel", "data entry", "Canva"]);

  await assert.rejects(backend.run("profiles:addSkill", { skill: `ok, ${"x".repeat(81)}` }, "ana"));
  await assert.rejects(backend.run("profiles:addSkill", { skill: Array.from({ length: 60 }, (_, i) => `s${i}`).join() }, "ana"));
  assert.deepEqual(await skills(), ["Excel", "data entry", "Canva"]);
});

test("applying twice keeps one application, and withdrawing allows a new one", async () => {
  const { backend, jobId } = await twoPeople();
  const first = await backend.run("applications:submit", { jobId }, "ana");
  assert.equal(await backend.run("applications:submit", { jobId }, "ana"), first);

  await backend.run("applications:withdraw", { applicationId: first }, "ana");
  assert.notEqual(await backend.run("applications:submit", { jobId }, "ana"), first);

  const [{ _id, _creationTime, ...row }] = backend.rows("applications");
  for (let i = 2; i < LIMITS.applications; i++) await backend.db.insert("applications", { ...row, jobId: `other${i}` });
  await backend.run("applications:withdraw", { applicationId: backend.rows("applications")[1]._id }, "ana");
  await assert.rejects(backend.run("applications:submit", { jobId }, "ana"), /at most 500/);
});

test("opening Tugma again saves the account only when something changed", async () => {
  const backend = createBackend();
  await backend.run("users:ensureCurrentUser", {}, "ana");
  const patch = backend.db.patch;
  let writes = 0;
  backend.db.patch = (...args) => (writes++, patch(...args));

  await backend.run("users:ensureCurrentUser", {}, "ana");
  assert.equal(writes, 0);

  await patch(backend.rows("users")[0]._id, { name: "Old name" });
  await backend.run("users:ensureCurrentUser", {}, "ana");
  assert.equal(writes, 1);
  assert.equal(backend.rows("users")[0].name, "ana");
});
