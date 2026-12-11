import { CheckCircle2, Lightbulb } from "lucide-react";
import "./MatchExplainCard.css";

// Uses the server-computed matchedSkills/missingSkills so it always agrees with the match score.
function MatchExplainCard({job}){const matched=job.matchedSkills;const missing=job.missingSkills;return <section className="match-explain"><div className="match-explain__heading"><Lightbulb size={16}/><div><span>Why this match</span><h3>Tugma shows the signals behind the score</h3></div></div><div className="match-explain__grid"><div><strong>{matched.length}/{job.skills.length}</strong><span>listed skills matched</span></div><div><strong>{job.setup}</strong><span>work setup</span></div></div>{matched.length>0&&<div className="match-explain__skills">{matched.map((skill)=><span key={skill}><CheckCircle2 size={12}/>{skill}</span>)}</div>}{missing.length>0&&<p>Closing the gap on <strong>{missing.slice(0,2).join(" and ")}</strong> could strengthen similar matches.</p>}</section>}
export default MatchExplainCard;
