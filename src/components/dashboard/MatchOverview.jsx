import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { useProfile } from "../../context/ProfileContext";
import { getCareerReadiness } from "../../utils/careerReadiness";
import "./MatchOverview.css";

function MatchOverview({ onNavigate }) {
  const { profile } = useProfile();
  const best = getCareerReadiness(profile)[0];
  const hasFit = best.wanted || best.score > 0;

  // They have skills, but no career track is wanted or asks for them: nothing true to say here.
  if (!hasFit && profile.skills.length > 0) return null;

  return (
    <motion.section
      className="match-overview"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="match-overview__icon">
        <Sparkles size={20} strokeWidth={1.7} />
      </div>

      <div className="match-overview__copy">
        <h2>{hasFit ? `${best.wanted ? "Your goal" : "Best fit"}: ${best.title}` : "Add your skills"}</h2>
        <p>
          {hasFit
            ? `${best.description} You have ${best.matched.length || "none"} of the ${best.matched.length + best.missing.length} skills Tugma looks for.`
            : "Tugma shows how many of your skills each job asks for."}
        </p>
      </div>

      <button className="match-overview__link" type="button" onClick={() => onNavigate(hasFit ? "Career" : "Profile")}>
        {hasFit ? "Career plan" : "Add skills"}
        <ArrowUpRight size={15} strokeWidth={1.8} />
      </button>
    </motion.section>
  );
}

export default MatchOverview;
