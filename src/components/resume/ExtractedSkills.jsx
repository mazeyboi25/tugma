import { CheckCircle2, Sparkles } from "lucide-react";
import { useProfile } from "../../context/ProfileContext";
import "./ExtractedSkills.css";

function ExtractedSkills() {
  const { profile } = useProfile();
  const suggestedSkills = ["React", "REST APIs", "TypeScript"].filter(
    (skill) => !profile.skills.some((existing)=>existing.toLowerCase() === skill.toLowerCase())
  );
  return (
    <section className="extracted-skills">
      <div className="extracted-skills__heading"><div><Sparkles size={18} strokeWidth={1.7}/><div><span>Skills detected</span><h2>What Tugma understands about you</h2></div></div><strong>{profile.skills.length}</strong></div>
      <div className="extracted-skills__current">{profile.skills.map((skill)=><span key={skill}><CheckCircle2 size={13} strokeWidth={1.8}/>{skill}</span>)}</div>
      <div className="extracted-skills__suggestions"><span>Skills worth learning next</span><div>{suggestedSkills.map((skill)=><span key={skill}>{skill}</span>)}</div></div>
    </section>
  );
}
export default ExtractedSkills;
