import { AlertCircle, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useProfile } from "../../context/ProfileContext";
import "./ResumeScore.css";

function ResumeScore() {
  const { profile } = useProfile();
  const checks = [
    { label: "Contact information", complete: Boolean(profile.email && profile.location) },
    { label: "Professional summary", complete: profile.about.length >= 40 },
    { label: "Five or more skills", complete: profile.skills.length >= 5 },
    { label: "Education", complete: Boolean(profile.education.degree) },
    { label: "Resume file", complete: Boolean(profile.resume.fileName) },
  ];
  const score = Math.round((checks.filter((item)=>item.complete).length / checks.length) * 100);
  return (
    <section className="resume-score">
      <div className="resume-score__heading"><div><span>Resume strength</span><h2>{score >= 80 ? "Strong foundation" : "Still room to improve"}</h2></div><strong>{score}</strong></div>
      <div className="resume-score__track"><motion.div initial={{width:0}} animate={{width:`${score}%`}} transition={{duration:.7}}/></div>
      <div className="resume-score__checks">{checks.map((item)=><div key={item.label}>{item.complete ? <CheckCircle2 size={14} strokeWidth={1.8}/> : <AlertCircle size={14} strokeWidth={1.8}/>}<span>{item.label}</span></div>)}</div>
    </section>
  );
}
export default ResumeScore;
