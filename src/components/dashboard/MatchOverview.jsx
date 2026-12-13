import { ArrowUpRight, Sparkles } from "lucide-react";
import { motion } from "motion/react";

import { useProfile } from "../../context/ProfileContext";
import { getCareerReadiness } from "../../utils/careerReadiness";
import "./MatchOverview.css";

function MatchOverview({ onOpenCareer }) {
  const { profile } = useProfile();
  const best = getCareerReadiness(profile)[0];
  const hasSkills = profile.skills.length > 0;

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
        <h2>{hasSkills ? `Best fit: ${best.title}` : "Add skills to see your best fit"}</h2>
        <p>
          {hasSkills
            ? `${best.description} You have ${best.matched.length} of the ${best.matched.length + best.missing.length} skills it asks for.`
            : "Tugma compares the skills on your profile with each career track."}
        </p>
      </div>

      {hasSkills && (
        <div className="match-overview__score">
          <strong>{best.score}%</strong>
          <span>ready</span>
        </div>
      )}

      <button className="match-overview__link" type="button" onClick={onOpenCareer}>
        Career plan
        <ArrowUpRight size={15} strokeWidth={1.8} />
      </button>
    </motion.section>
  );
}

export default MatchOverview;
