import { useState } from "react";
import { AlertCircle, ArrowUpRight, BriefcaseBusiness, CheckCircle2, MapPin, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useQuery } from "convex/react";

import { api } from "../../../convex/_generated/api";
import { FEWEST_SKILLS } from "../../../convex/lib/matching.js";
import { useApplications } from "../../context/ApplicationsContext";
import { locationWarning } from "../../utils/publicJobs";
import Dialog from "../layout/Dialog";
import LoadingText from "../layout/LoadingText";
import CompanyLogo from "./CompanyLogo";
import SaveButton from "./SaveButton";
import "./JobDetailDrawer.css";

function JobDetailDrawer({ job, ...props }) {
  return (
    <AnimatePresence>
      {job && <JobDetail key={job.id} job={job} {...props} />}
    </AnimatePresence>
  );
}

function explainMatch({ skills, matchedSkills }) {
  if (skills.length === 0) return "This listing doesn't name any skill Tugma can compare.";

  if (skills.length === 1) {
    return `Tugma found one skill in this listing, and you ${matchedSkills.length ? "" : "don't "}have it on your profile.`;
  }
  return `You have ${matchedSkills.length || "none"} of the ${skills.length} skills Tugma found in this listing.`;
}

function JobDetail({ job, onClose }) {
  // The list leaves out what only this panel needs. Null when the listing has closed since.
  const details = useQuery(api.jobs.get, { id: job.id });

  return (
    <Dialog
      className="job-drawer"
      label={`${job.title} at ${job.company}`}
      onClose={onClose}
      initial={{ x: 40, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 35, opacity: 0, transition: { duration: 0.16 } }}
      transition={{ type: "spring", damping: 28, stiffness: 290 }}
    >
      <div className="job-drawer__top">
        <button className="job-drawer__icon-button" type="button" onClick={onClose} aria-label="Close">
          <X size={18} strokeWidth={1.8} />
        </button>
        <SaveButton job={job} />
      </div>

      <div className="job-drawer__company">
        <div className="job-drawer__logo"><CompanyLogo job={job} /></div>
        <span>{job.company}</span>
      </div>

      <h2>{job.title}</h2>

      <div className="job-drawer__meta">
        <span><MapPin size={14} strokeWidth={1.8} />{job.location}</span>
        <span><BriefcaseBusiness size={14} strokeWidth={1.8} />{job.type}</span>
      </div>
      {locationWarning(job) && <p className="job-drawer__warning">{locationWarning(job)}</p>}

      <div className="job-drawer__salary">
        <span>Salary</span>
        <strong>{job.salary}</strong>
      </div>

      <section className="job-drawer__match">
        {job.matchedSkills.length >= FEWEST_SKILLS && (
          <>
            <div><span>Skills match</span><strong>{job.match}%</strong></div>
            <div className="job-drawer__match-track">
              <motion.div initial={{ width: 0 }} animate={{ width: `${job.match}%` }} transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }} />
            </div>
          </>
        )}
        <p>
          {job.role && `The title is similar to “${job.role}”. `}
          {explainMatch(job)}
        </p>
      </section>

      {job.matchedSkills.length > 0 && (
        <section className="job-drawer__section">
          <h3>You already have</h3>
          <div className="job-drawer__requirements">
            {job.matchedSkills.map((skill) => (
              <div key={skill}><CheckCircle2 size={15} strokeWidth={1.8} /><span>{skill}</span></div>
            ))}
          </div>
        </section>
      )}

      {job.missingSkills.length > 0 && (
        <section className="job-drawer__section">
          <h3>Not on your profile</h3>
          <div className="job-drawer__requirements job-drawer__requirements--missing">
            {job.missingSkills.map((skill) => (
              <div key={skill}><AlertCircle size={15} strokeWidth={1.8} /><span>{skill}</span></div>
            ))}
          </div>
        </section>
      )}

      <section className="job-drawer__section">
        <h3>About the role</h3>
        <p className="job-drawer__description">
          {details === undefined ? <LoadingText>Loading…</LoadingText> : details?.description}
        </p>
        <a className="job-drawer__source" href={job.sourceUrl} target="_blank" rel="noopener noreferrer">
          Full listing on {job.sourceLabel}
          <ArrowUpRight size={14} strokeWidth={1.8} />
        </a>
      </section>

      <div className="job-drawer__footer" aria-live="polite">
        {details === null
          ? <p>This job is no longer listed.</p>
          : <ApplySteps job={job} applyUrl={details?.applyUrl} />}
      </div>
    </Dialog>
  );
}

// Applying happens on the source's own page, so only the person can say whether they did.
function ApplySteps({ job, applyUrl }) {
  const { hasApplied, submitApplication } = useApplications();
  const [opened, setOpened] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  if (hasApplied(job.id)) return <p>This job is in your Applications.</p>;

  const handleOpen = () => applyUrl && setOpened(true); // the link is still loading at first

  if (!opened) {
    return (
      <>
        <a
          className="job-drawer__apply"
          href={applyUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleOpen}
          onAuxClick={handleOpen}
        >
          Apply on {job.sourceLabel}
          <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
        </a>
        <p>Opens in a new tab. Tugma doesn't send anything to the employer for you.</p>
      </>
    );
  }

  async function track() {
    if (saving) return;
    setSaving(true);
    setError("");
    try {
      await submitApplication({ jobId: job.id });
    } catch (error) {
      console.error("Failed to add application:", error);
      setError("We couldn't add this job to your Applications. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <strong>Did you apply on {job.sourceLabel}?</strong>
      <div className="job-drawer__answers">
        <button type="button" onClick={() => setOpened(false)}>Not yet</button>
        <button type="button" className="job-drawer__apply" autoFocus aria-disabled={saving} onClick={track}>
          {saving ? "Adding…" : "Yes, track it"}
        </button>
      </div>
      <p role="alert">{error}</p>
    </>
  );
}

export default JobDetailDrawer;
