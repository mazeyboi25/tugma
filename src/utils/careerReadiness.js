import { detectSkills } from "../../convex/lib/skills.js";
import { careerTracks } from "../data/career.js";

// Best fit first. Skills are recognised the same way as in job matching, so "MS Excel" counts as Excel.
export function getCareerReadiness(profile) {
  const have = new Set(detectSkills(profile.skills.join("\n")));

  return careerTracks.map((track) => {
    const allSkills = [...track.coreSkills, ...track.growthSkills];
    const matched = allSkills.filter((skill) => have.has(skill));
    const missing = allSkills.filter((skill) => !have.has(skill));
    const coreWeight = track.coreSkills.filter((skill) => have.has(skill)).length / track.coreSkills.length;
    const totalWeight = matched.length / allSkills.length;
    const score = Math.round((coreWeight * 0.7 + totalWeight * 0.3) * 100);

    return { ...track, score, matched, missing };
  }).sort((a, b) => b.score - a.score);
}

// Skills missing from the closest tracks. Empty until at least one track matches.
export function getPrioritySkills(profile) {
  const counts = new Map();
  getCareerReadiness(profile).filter(({ score }) => score > 0).slice(0, 3).forEach((track) => {
    track.missing.forEach((skill) => counts.set(skill, (counts.get(skill) || 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([skill, relevance]) => ({ skill, relevance }));
}
