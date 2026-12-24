// Compares a person's skills with the skills a listing asks for. Runs on the server and in the
// browser, so everyone can share one copy of the job list instead of each getting a scored one.

import { detectSkills } from "./skills.js";

// Profile skills in the wording listings use, so "MS Excel" counts as Excel. Skills Tugma
// can't recognise are left out, so they never raise or lower a score.
export function recognisedSkills(profileSkills) {
  return new Set(detectSkills(profileSkills.join("\n")));
}

// Having the only skill found in a listing doesn't make someone a 100% fit for it. Pages show
// a percentage only when this many skills match.
export const FEWEST_SKILLS = 3;

export function matchJob(listedSkills, have) {
  const matchedSkills = listedSkills.filter((skill) => have.has(skill));
  return {
    matchedSkills,
    missingSkills: listedSkills.filter((skill) => !have.has(skill)),
    match: Math.round((matchedSkills.length / Math.max(listedSkills.length, FEWEST_SKILLS)) * 100),
  };
}
