import {
  motion,
  useReducedMotion,
} from "motion/react";

import "./MatchRing.css";

function MatchRing({
  value,
  size = 54,
}) {
  const reducedMotion = useReducedMotion();

  const radius = 21;
  const circumference = 2 * Math.PI * radius;

  const offset =
    circumference -
    (value / 100) * circumference;

  return (
    <div
      className="match-ring"
      style={{
        width: size,
        height: size,
      }}
      role="img"
      aria-label={`${value}% skills match`}
    >
      <svg
        viewBox="0 0 52 52"
        className="match-ring__svg"
      >
        <circle
          className="match-ring__track"
          cx="26"
          cy="26"
          r={radius}
        />

        <motion.circle
          className="match-ring__progress"
          cx="26"
          cy="26"
          r={radius}
          strokeDasharray={circumference}
          initial={{
            strokeDashoffset: reducedMotion
              ? offset
              : circumference,
          }}
          animate={{
            strokeDashoffset: offset,
          }}
          transition={{
            duration: reducedMotion ? 0 : 0.8,
            ease: [0.22, 1, 0.36, 1],
          }}
        />
      </svg>

      <div className="match-ring__value">
        <strong>{value}</strong>
        <span>%</span>
      </div>
    </div>
  );
}

export default MatchRing;