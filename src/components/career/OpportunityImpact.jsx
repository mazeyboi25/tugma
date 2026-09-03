import { ArrowRight, TrendingUp } from "lucide-react";
import { useProfile } from "../../context/ProfileContext";
import { getPrioritySkills } from "../../utils/careerReadiness";
import "./OpportunityImpact.css";

function OpportunityImpact() {
  const { profile } = useProfile();
  const priorities = getPrioritySkills(profile).slice(0,3);
  const impact = [14, 11, 8];

  return (
    <section className="opportunity-impact">
      <div className="opportunity-impact__heading"><div><TrendingUp size={18} strokeWidth={1.7}/><div><span>Opportunity impact</span><h2>Small skill upgrades, wider job pool</h2></div></div></div>
      <div className="opportunity-impact__list">
        {priorities.map((item,index)=><div key={item.skill}><strong>{item.skill}</strong><span>Could improve fit across {impact[index]} nearby roles</span><ArrowRight size={14} strokeWidth={1.7}/></div>)}
      </div>
    </section>
  );
}
export default OpportunityImpact;
