import assert from "node:assert/strict";
import { test } from "node:test";

import { SKILL_VOCABULARY } from "../convex/lib/skills.js";
import { careerTracks } from "../src/data/career.js";
import { getCareerReadiness, getPrioritySkills } from "../src/utils/careerReadiness.js";

test("every track skill can be matched against listings", () => {
  for (const { title, coreSkills, growthSkills } of careerTracks) {
    const skills = [...coreSkills, ...growthSkills];
    assert.equal(new Set(skills).size, skills.length, `${title} repeats a skill`);
    for (const skill of skills) assert.ok(SKILL_VOCABULARY.includes(skill), `${title}: ${skill}`);
  }
  assert.equal(new Set(careerTracks.map(({ id }) => id)).size, careerTracks.length);
});

test("the closest track comes first and loose spellings count", () => {
  const [best] = getCareerReadiness({ skills: ["bookkeeping", "MS Excel", "accounting basics"] });
  assert.equal(best.id, "bookkeeper");
  assert.deepEqual(best.matched, ["Bookkeeping", "Accounting", "Excel"]);
  assert.equal(best.score, 85);
});

test("a job the person wants comes before a closer fit", () => {
  const profile = { skills: ["Customer service", "CRM"], preferences: { roles: ["Bookkeeper", "VA"] } };
  const [first, second, third] = getCareerReadiness(profile);
  assert.deepEqual([first.id, second.id].sort(), ["bookkeeper", "virtual-assistant"]);
  assert.ok(first.wanted && second.wanted && !third.wanted);
  assert.equal(third.id, "customer-support");
  assert.deepEqual(getPrioritySkills(profile), first.missing);
});

test("no matching skills means no score and no suggestions", () => {
  for (const skills of [[], ["Welding"]]) {
    assert.equal(getCareerReadiness({ skills })[0].score, 0);
    assert.deepEqual(getPrioritySkills({ skills }), []);
  }
  assert.ok(getPrioritySkills({ skills: ["Sales"] }).length > 0);
});
