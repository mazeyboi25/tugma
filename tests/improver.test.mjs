// Run with: npm test
import { test } from "node:test";
import assert from "node:assert/strict";

import { TRIAL_RUNS, askForImprovements, keepGrounded, trialStatus } from "../convex/lib/improver.js";

const DAY = 24 * 60 * 60 * 1000;
const RESUME = "Juan Dela Cruz\nEncoder, 2021 - 2024\nDid data entry in Excel for 3  branches\nAnswered calls";

test("the trial starts on the first run and ends after 7 days or the last run", () => {
  assert.deepEqual(trialStatus(undefined, 0), { runsLeft: TRIAL_RUNS, endsAt: null });
  assert.deepEqual(trialStatus({ runs: 0, startedAt: 0, lastRunAt: 0 }, 99 * DAY), { runsLeft: TRIAL_RUNS, endsAt: null });
  assert.deepEqual(trialStatus({ runs: 2, startedAt: 0, lastRunAt: 0 }, 7 * DAY - 1), { runsLeft: TRIAL_RUNS - 2, endsAt: 7 * DAY });
  assert.equal(trialStatus({ runs: 2, startedAt: 0, lastRunAt: 0 }, 7 * DAY).runsLeft, 0);
  assert.equal(trialStatus({ runs: TRIAL_RUNS, startedAt: 0, lastRunAt: 0 }, 1).runsLeft, 0);
});

test("keepGrounded drops rewrites that add facts the resume doesn't have", () => {
  const rewrite = (original, improved) => keepGrounded(RESUME, [{ original, improved, reason: "" }]).length;
  assert.equal(rewrite("Did data entry in Excel for 3 branches", "Entered data in Excel for 3 branches"), 1);
  assert.equal(rewrite("Answered calls", "Answered 50 calls a day"), 0, "invented number");
  assert.equal(rewrite("Answered calls", "Answered calls and used Salesforce"), 0, "invented skill");
  assert.equal(rewrite("Managed a team", "Led a team"), 0, "line not in the resume");
  assert.equal(rewrite("Answered calls", "answered  calls"), 0, "no change");
  assert.equal(rewrite("Answered calls", " "), 0, "empty rewrite");
});

const clientReturning = (stop_reason, answer) => {
  const sent = [];
  const create = async (request) => {
    sent.push(request);
    return { stop_reason, content: answer === undefined ? [] : [{ type: "thinking", thinking: "" }, { type: "text", text: answer }] };
  };
  return { sent, beta: { messages: { create } } };
};

test("askForImprovements returns only grounded suggestions", async () => {
  const client = clientReturning("end_turn", JSON.stringify({
    suggestions: [
      { original: "Answered calls", improved: "Answered customer calls", reason: "Clearer." },
      { original: "Answered calls", improved: "Answered 99 calls", reason: "Invented." },
    ],
    questions: ["How many calls a day?"],
  }));
  const result = await askForImprovements(client, RESUME);
  assert.deepEqual(result.suggestions.map((s) => s.improved), ["Answered customer calls"]);
  assert.deepEqual(result.questions, ["How many calls a day?"]);
  assert.ok(client.sent[0].messages[0].content.includes(RESUME));
});

test("askForImprovements discards unfinished or declined answers", async (t) => {
  t.mock.method(console, "error", () => {});
  for (const reason of ["max_tokens", "refusal", "schema_enforcement_failed"]) {
    assert.equal(await askForImprovements(clientReturning(reason, '{"sugg'), RESUME), null);
  }
  assert.equal(await askForImprovements(clientReturning("end_turn"), RESUME), null);
});
