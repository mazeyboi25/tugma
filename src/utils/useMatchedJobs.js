import { useMemo } from "react";
import { useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";
import { matchJob, recognisedSkills } from "../../convex/lib/matching.js";
import { useProfile } from "../context/ProfileContext";
import { findJobs, fitTitle } from "./publicJobs";

// Every open job with this person's match: titles that fit a job they want first, then those that
// need the most of their skills, then the newest. Undefined while loading.
export function useMatchedJobs() {
  const listed = useQuery(api.jobs.listPublic);
  const { profile: { skills, preferences: { roles } } } = useProfile();

  return useMemo(() => {
    if (!listed) return undefined;
    const have = recognisedSkills(skills);
    return findJobs(listed)
      .map((job) => ({ ...job, ...matchJob(job.skills, have), ...fitTitle(job.title, roles) }))
      .sort((a, b) => b.titleFit - a.titleFit || b.match - a.match);
  }, [listed, skills, roles]);
}
