import {
  ArrowUpRight,
  CheckCircle2,
  MapPin,
} from "lucide-react";

import { motion } from "motion/react";

import { FEWEST_SKILLS } from "../../../convex/lib/matching.js";
import { useApplications } from "../../context/ApplicationsContext";
import { formatPosted } from "../../utils/formatPosted";
import CompanyLogo from "./CompanyLogo";
import MatchRing from "./MatchRing";
import SaveButton from "./SaveButton";

import "./JobCard.css";

const MOST_SKILLS = 6;

function JobCard({
  job,
  onOpen,
}) {
  const { hasApplied } = useApplications();
  // The ones on the person's profile come first.
  const skills = [...job.matchedSkills, ...job.missingSkills];
  const matched = job.matchedSkills.length;

  return (
    <motion.article
      className="job-card"
      whileHover={{
        y: -3,
      }}
      transition={{
        duration: 0.18,
      }}
    >
      <div className="job-card__top">
        <div className="job-card__company">
          <div className="job-card__logo">
            <CompanyLogo key={job.id} job={job} />
          </div>

          <div>
            <strong>{job.company}</strong>
            <span>
              {formatPosted(job.postedAt)} · via{" "}
              <a
                className="job-card__source"
                href={job.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {job.sourceLabel}
              </a>
            </span>
          </div>
        </div>

        <SaveButton job={job} />
      </div>

      <div className="job-card__heading">
        <div>
          <h3>
            <button
              type="button"
              className="job-card__open"
              onClick={() => onOpen(job)}
            >
              {job.title}
            </button>
          </h3>

          <div className="job-card__meta">
            <span>
              <MapPin
                size={13}
                strokeWidth={1.8}
              />

              {job.location}
            </span>
          </div>

          {job.role && (
            <p className="job-card__reason">
              <CheckCircle2 size={13} strokeWidth={1.8} />
              Similar to “{job.role}”
            </p>
          )}

          {matched > 0 && matched < FEWEST_SKILLS && (
            <p className="job-card__reason">
              <CheckCircle2 size={13} strokeWidth={1.8} />
              {matched} of {skills.length} {skills.length === 1 ? "skill" : "skills"}
            </p>
          )}
        </div>

        {matched >= FEWEST_SKILLS && <MatchRing value={job.match} />}
      </div>

      <strong className="job-card__salary">
        {job.salary}
      </strong>

      <div className="job-card__skills">
        {skills.slice(0, MOST_SKILLS).map((skill) => (
          <span key={skill}>
            {skill}
          </span>
        ))}
        {skills.length > MOST_SKILLS && <span>+{skills.length - MOST_SKILLS} more</span>}
      </div>

      <div className="job-card__footer">
        <span>{hasApplied(job.id) ? "In your Applications" : job.type}</span>

        {/* The title's button covers the whole card, so this is only a visible cue. */}
        <span className="job-card__view" aria-hidden="true">
          View job

          <ArrowUpRight
            size={15}
            strokeWidth={1.8}
          />
        </span>
      </div>
    </motion.article>
  );
}

export default JobCard;