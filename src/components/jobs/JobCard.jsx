import {
  ArrowUpRight,
  Bookmark,
  BriefcaseBusiness,
  MapPin,
} from "lucide-react";

import { motion } from "motion/react";

import CompanyLogo from "./CompanyLogo";
import MatchRing from "./MatchRing";

import "./JobCard.css";

const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

function formatPosted(postedAt) {
  const hours = Math.round((postedAt - Date.now()) / 3_600_000);
  if (hours > -24) return relativeTime.format(hours, "hour");
  return relativeTime.format(Math.round(hours / 24), "day");
}

function JobCard({
  job,
  onOpen,
  onSave,
}) {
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

        <button
          type="button"
          className="job-card__save"
          aria-label={`Save ${job.title}`}
          onClick={() => onSave?.(job)}
        >
          <Bookmark
            size={17}
            strokeWidth={1.8}
          />
        </button>
      </div>

      <div className="job-card__heading">
        <div>
          <h3>{job.title}</h3>

          <div className="job-card__meta">
            <span>
              <MapPin
                size={13}
                strokeWidth={1.8}
              />

              {job.location}
            </span>

            <span>
              <BriefcaseBusiness
                size={13}
                strokeWidth={1.8}
              />

              {job.setup}
            </span>
          </div>
        </div>

        <MatchRing value={job.match} />
      </div>

      <strong className="job-card__salary">
        {job.salary}
      </strong>

      <div className="job-card__skills">
        {job.skills.map((skill) => (
          <span key={skill}>
            {skill}
          </span>
        ))}
      </div>

      <div className="job-card__footer">
        <span>{job.type}</span>

        <button
          type="button"
          onClick={() => onOpen?.(job)}
        >
          View match

          <ArrowUpRight
            size={15}
            strokeWidth={1.8}
          />
        </button>
      </div>
    </motion.article>
  );
}

export default JobCard;