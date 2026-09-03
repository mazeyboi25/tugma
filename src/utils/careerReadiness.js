import { careerTracks } from "../data/career";

function hasSkill(skills, skill) {
  return skills.some((item) => item.toLowerCase() === skill.toLowerCase());
}

export function getCareerReadiness(profile) {
  return careerTracks.map((track) => {
    const allSkills = [...track.coreSkills, ...track.growthSkills];
    const matched = allSkills.filter((skill) => hasSkill(profile.skills, skill));
    const missing = allSkills.filter((skill) => !hasSkill(profile.skills, skill));
    const coreMatched = track.coreSkills.filter((skill) => hasSkill(profile.skills, skill)).length;
    const coreWeight = coreMatched / track.coreSkills.length;
    const totalWeight = matched.length / allSkills.length;
    const score = Math.round((coreWeight * 0.7 + totalWeight * 0.3) * 100);

    return { ...track, score, matched, missing };
  }).sort((a, b) => b.score - a.score);
}

export function getPrioritySkills(profile) {
  const readiness = getCareerReadiness(profile);
  const counts = new Map();
  readiness.slice(0, 3).forEach((track) => {
    track.missing.forEach((skill) => counts.set(skill, (counts.get(skill) || 0) + 1));
  });
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([skill, relevance]) => ({ skill, relevance }));
}
