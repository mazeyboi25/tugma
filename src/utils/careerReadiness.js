import { recognisedSkills } from "../../convex/lib/matching.js";
import { careerTracks } from "../data/career.js";
import { fitTitle } from "./publicJobs.js";

// Jobs the person wants first, then the closest fit.
export function getCareerReadiness(profile) {
  const have = recognisedSkills(profile.skills);
  const roles = profile.preferences?.roles ?? [];

  return careerTracks.map((track) => {
    const allSkills = [...track.coreSkills, ...track.growthSkills];
    const matched = allSkills.filter((skill) => have.has(skill));
    const missing = allSkills.filter((skill) => !have.has(skill));
    const coreWeight = track.coreSkills.filter((skill) => have.has(skill)).length / track.coreSkills.length;
    const totalWeight = matched.length / allSkills.length;
    const score = Math.round((coreWeight * 0.7 + totalWeight * 0.3) * 100);

    return { ...track, score, matched, missing, wanted: fitTitle(track.title, roles).titleFit > 0 };
  }).sort((a, b) => b.wanted - a.wanted || b.score - a.score);
}

// What the first track still needs. Empty until a track is wanted or matches.
export function getPrioritySkills(profile) {
  const [track] = getCareerReadiness(profile);
  return track.wanted || track.score > 0 ? track.missing : [];
}
