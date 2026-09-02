import {
  ArrowUpRight,
  CheckCircle2,
  Sparkles,
} from "lucide-react";

import { motion } from "motion/react";

import "./MatchOverview.css";

function MatchOverview() {
  return (
    <motion.section
      className="match-overview"
      initial={{
        opacity: 0,
        y: 8,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.4,
        ease: [0.22, 1, 0.36, 1],
      }}
    >
      <div className="match-overview__icon">
        <Sparkles
          size={20}
          strokeWidth={1.7}
        />
      </div>

      <div className="match-overview__copy">
        <span>Your strongest lane</span>

        <h2>Front-end development</h2>

        <p>
          Your current skills line up especially well with
          junior web and interface roles.
        </p>
      </div>

      <div className="match-overview__score">
        <strong>91%</strong>
        <span>career fit</span>
      </div>

      <div className="match-overview__divider" />

      <div className="match-overview__note">
        <CheckCircle2
          size={16}
          strokeWidth={1.8}
        />

        <div>
          <strong>12 fresh matches</strong>
          <span>since your last visit</span>
        </div>

        <button
          type="button"
          aria-label="Open career overview"
        >
          <ArrowUpRight
            size={15}
            strokeWidth={1.8}
          />
        </button>
      </div>
    </motion.section>
  );
}

export default MatchOverview;