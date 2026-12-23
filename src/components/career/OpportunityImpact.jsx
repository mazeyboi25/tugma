import { TrendingUp } from "lucide-react";
import { useQuery } from "convex/react";

import { api } from "../../../convex/_generated/api";
import { useProfile } from "../../context/ProfileContext";
import { getPrioritySkills } from "../../utils/careerReadiness";
import "./OpportunityImpact.css";

function countOpenRoles(jobs, skill) {
  const wanted = skill.toLowerCase();
  return jobs.filter((job) => job.skills?.some((s) => s.toLowerCase() === wanted)).length;
}

function OpportunityImpact() {
  const { profile } = useProfile();
  const jobs = useQuery(api.jobs.listOpen);
  const priorities = getPrioritySkills(profile).slice(0, 3);

  if (priorities.length === 0) return null;

  return (
    <section className="opportunity-impact">
      <div className="opportunity-impact__heading"><div><TrendingUp size={18} strokeWidth={1.7}/><div><h2>Skills worth adding next</h2></div></div></div>
      <div className="opportunity-impact__list">
        {priorities.map((item) => (
          <div key={item.skill}>
            <strong>{item.skill}</strong>
            <span>{jobs ? `In ${countOpenRoles(jobs, item.skill)} of the ${jobs.length} listings shown to you` : "Checking open roles…"}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default OpportunityImpact;
