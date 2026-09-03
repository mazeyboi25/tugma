import { BookOpen, Clock3 } from "lucide-react";
import { learningCatalog } from "../../data/career";
import { useProfile } from "../../context/ProfileContext";
import { getPrioritySkills } from "../../utils/careerReadiness";
import "./LearningRecommendations.css";

function LearningRecommendations() {
  const { profile } = useProfile();
  const skills = getPrioritySkills(profile).slice(0,3);
  return (
    <section className="learning-recommendations">
      <div className="learning-recommendations__heading"><BookOpen size={18} strokeWidth={1.7}/><div><span>Learning plan</span><h2>What to learn next</h2></div></div>
      <div className="learning-recommendations__grid">
        {skills.map(({skill})=>{const detail=learningCatalog[skill] || {level:"Useful",estimate:"1 to 3 weeks",unlocks:"More matching roles"};return <article key={skill}><span>{detail.level}</span><h3>{skill}</h3><p>{detail.unlocks}</p><small><Clock3 size={12}/>{detail.estimate}</small></article>})}
      </div>
    </section>
  );
}
export default LearningRecommendations;
