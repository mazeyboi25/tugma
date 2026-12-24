import { CheckCircle2, Circle } from "lucide-react";
import { motion } from "motion/react";
import { useProfile } from "../../context/ProfileContext";
import "./ProfileStrength.css";

function ProfileStrength() {
  const { profile } = useProfile();
  const checks = [
    { label: "Basic information", complete: Boolean(profile.name && profile.email && profile.location) },
    { label: "Professional summary", complete: profile.about.length >= 40 },
    { label: "Five or more skills", complete: profile.skills.length >= 5 },
    { label: "Jobs you want", complete: profile.preferences.roles.length > 0 },
    { label: "Resume", complete: Boolean(profile.resume) },
  ];
  const completed = checks.filter((item) => item.complete).length;
  const score = Math.round((completed / checks.length) * 100);

  return (
    <section className="profile-strength">
      <div className="profile-strength__top"><div><h2>Profile completeness</h2></div><strong>{score}%</strong></div>
      <div className="profile-strength__track"><motion.div initial={{ width: 0 }} animate={{ width: `${score}%` }} transition={{ duration: .7 }} /></div>
      <div className="profile-strength__checks">
        {checks.map((item)=><div key={item.label} className={item.complete ? "profile-strength__check profile-strength__check--done" : "profile-strength__check"}>{item.complete ? <CheckCircle2 size={14} strokeWidth={1.7} aria-label="Done:"/> : <Circle size={14} strokeWidth={1.7} aria-label="To do:"/>}{item.label}</div>)}
      </div>
    </section>
  );
}
export default ProfileStrength;
