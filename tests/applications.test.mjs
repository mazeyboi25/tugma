import assert from "node:assert/strict";
import { test } from "node:test";

import { isCalendarDate, manilaDate } from "../convex/lib/applications.js";
import { applicationChanges, followUpLabel, isFollowUpDue } from "../src/utils/applications.js";

test("dates are recorded in Philippine time", () => {
  assert.match(manilaDate(Date.UTC(2026, 0, 7, 23, 0)), /8/); // 7am on the 8th in Manila
  assert.match(manilaDate(Date.UTC(2026, 0, 7, 12, 0)), /7/);
});

test("only real calendar days are accepted", () => {
  assert.ok(isCalendarDate("2028-02-29"));
  for (const bad of ["2026-02-30", "2026-13-01", "26-01-01", "tomorrow", ""]) assert.equal(isCalendarDate(bad), false, bad);
});

test("the application panel saves only what was edited in it", () => {
  const newer = { status: "Applied", notes: "Added on my phone" };
  assert.deepEqual(applicationChanges(newer, { status: "Interview" }), { status: "Interview" });
  assert.deepEqual(applicationChanges(newer, { status: "Applied", followUpOn: "" }), {});
  assert.deepEqual(applicationChanges({ ...newer, followUpOn: "2026-12-28" }, { followUpOn: "", notes: "" }), { followUpOn: "", notes: "" });
  assert.deepEqual(applicationChanges({ status: "Withdrawn" }, { status: "Interview", notes: "Too far" }), { notes: "Too far" });
});

test("follow-ups are due on their day and only for open applications", () => {
  const today = "2026-12-23";
  assert.equal(followUpLabel({ status: "Applied" }, today), "");
  assert.equal(followUpLabel({ status: "Applied", followUpOn: today }, today), "Follow up today");
  assert.match(followUpLabel({ status: "Applied", followUpOn: "2026-12-20" }, today), /^Follow-up was due .*20/);
  assert.match(followUpLabel({ status: "Interview", followUpOn: "2026-12-28" }, today), /^Follow up .*28/);
  assert.equal(followUpLabel({ status: "Not selected", followUpOn: "2026-12-20" }, today), "");
  assert.equal(isFollowUpDue({ status: "Applied", followUpOn: "2026-12-24" }, today), false);
  assert.equal(isFollowUpDue({ status: "Withdrawn", followUpOn: today }, today), false);
});
