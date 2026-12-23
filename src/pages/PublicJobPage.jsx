import { useEffect, useRef } from "react";
import { SignUpButton } from "@clerk/react";
import { useQuery } from "convex/react";
import { ArrowLeft, ArrowUpRight } from "lucide-react";

import { api } from "../../convex/_generated/api";
import CompanyLogo from "../components/jobs/CompanyLogo";
import LoadingText from "../components/layout/LoadingText";
import { formatPosted } from "../utils/formatPosted";

function PublicJobPage({ jobId, onBack }) {
  const job = useQuery(api.jobs.get, { id: jobId });
  const headingRef = useRef(null);
  const title = job ? `${job.title} at ${job.company}` : job === null ? "Job no longer listed" : "";

  // Tells screen readers the page changed.
  useEffect(() => {
    if (!title) return;
    document.title = `${title} · Tugma`;
    headingRef.current.focus({ preventScroll: true });
  }, [title]);

  const back = (
    <a className="public-back" href="/" onClick={onBack}>
      <ArrowLeft size={16} strokeWidth={1.8} aria-hidden="true" />
      All jobs
    </a>
  );

  if (!job) {
    return (
      <div className="public-job public-job--message" aria-busy={job === undefined}>
        {back}
        {job === undefined ? (
          <p role="status"><LoadingText>Loading job…</LoadingText></p>
        ) : (
          <>
            <h1 ref={headingRef} tabIndex={-1}>This job is no longer listed</h1>
            <p>It may have closed, or the link may be wrong.</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="public-job">
      {back}

      <article>
        <div className="public-job__company">
          <div className="public-logo">
            <CompanyLogo job={job} />
          </div>
          <span>{job.company}</span>
        </div>

        <h1 ref={headingRef} tabIndex={-1}>{job.title}</h1>
        <p className="public-job__facts">
          {job.location} · {job.type} · {job.salary} · Posted {formatPosted(job.postedAt)}
        </p>
        {!/Philippines|Worldwide/.test(job.location) && (
          <p className="public-job__facts">
            This listing doesn't name the Philippines. Check its location rules before you apply.
          </p>
        )}

        {job.skills.length > 0 && (
          <section>
            <h2>Skills this listing mentions</h2>
            <ul className="public-job__skills">
              {job.skills.map((skill) => <li key={skill}>{skill}</li>)}
            </ul>
          </section>
        )}

        <section>
          <h2>About the job</h2>
          <p className="public-job__description">{job.description}</p>
          <a className="public-link" href={job.sourceUrl} target="_blank" rel="noopener noreferrer">
            See the original on {job.sourceLabel}
          </a>
        </section>
      </article>

      <aside>
        <div className="public-job__apply">
          <a className="public-button" href={job.applyUrl} target="_blank" rel="noopener noreferrer">
            Apply on {job.sourceLabel}
            <ArrowUpRight size={16} strokeWidth={1.8} aria-hidden="true" />
          </a>
          <p>Opens in a new tab. You don't need a Tugma account.</p>
        </div>

        <div className="public-job__account">
          <h2>Interested in this job?</h2>
          <p>Create a free account to save it, track your application and see which skills you match.</p>
          <SignUpButton mode="modal">
            <button className="public-button public-button--outline" type="button">Create free account</button>
          </SignUpButton>
        </div>
      </aside>
    </div>
  );
}

export default PublicJobPage;
