import { CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { useProfile } from "../../context/ProfileContext";
import "./ProfileStrength.css";

function ProfileStrength() {
  const { profile } = useProfile();
  const checks = [
    { label: "Basic information", complete: Boolean(profile.name && profile.email && profile.location) },
    { label: "Professional summary", complete: profile.about.length >= 40 },
    { label: "Skills", complete: profile.skills.length >= 5 },
    { label: "Career preferences", complete: profile.preferences.roles.length > 0 },
    { label: "Resume", complete: Boolean(profile.resume.fileName) },
  ];
  const completed = checks.filter((item) => item.complete).length;
  const score = Math.round((completed / checks.length) * 100);

  return (
    <section className="profile-strength">
      <div className="profile-strength__top"><div><span>Profile strength</span><h2>{score}% complete</h2></div><strong>{score}%</strong></div>
      <div className="profile-strength__track"><motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: .7 }} /></div>
      <div className="profile-strength__checks">
        {checks.map((item)=><div key={item.label} className={item.complete ? "profile-strength__check profile-strength__check--done" : "profile-strength__check"}><CheckCircle2 size={14} strokeWidth={1.7}/>{item.label}</div>)}
      </div>
    </section>
  );
}
export default ProfileStrength;
