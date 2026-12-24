import { TrendingUp } from "lucide-react";
import { useQuery } from "convex/react";

import { api } from "../../../convex/_generated/api";
import { useProfile } from "../../context/ProfileContext";
import { getPrioritySkills } from "../../utils/careerReadiness";
import { findJobs } from "../../utils/publicJobs";
import "./OpportunityImpact.css";

function OpportunityImpact() {
  const { profile } = useProfile();
  const listed = useQuery(api.jobs.listPublic);
  const jobs = findJobs(listed ?? []);

  // Only what open listings ask for, most wanted first.
  const skills = getPrioritySkills(profile)
    .map((skill) => ({ skill, count: jobs.filter((job) => job.skills.includes(skill)).length }))
    .filter(({ count }) => count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 3);

  if (skills.length === 0) return null;

  return (
    <section className="opportunity-impact">
      <div className="opportunity-impact__heading"><div><TrendingUp size={18} strokeWidth={1.7}/><div><h2>Skills worth adding next</h2></div></div></div>
      <div className="opportunity-impact__list">
        {skills.map(({ skill, count }) => (
          <div key={skill}>
            <strong>{skill}</strong>
            <span>In {count} of {jobs.length} open jobs</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default OpportunityImpact;
