import { useEffect, useRef, useState } from "react";
import { SignUpButton } from "@clerk/react";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";

import { api } from "../../convex/_generated/api";
import CompanyLogo from "../components/jobs/CompanyLogo";
import LoadingText from "../components/layout/LoadingText";
import { formatPosted } from "../utils/formatPosted";
import { findJobs, JOB_FIELDS } from "../utils/publicJobs";

const PAGE_SIZE = 20;

function JobRow({ job, onFollow }) {
  return (
    <li className="public-job-row">
      <div className="public-logo">
        <CompanyLogo job={job} />
      </div>

      <div className="public-job-row__body">
        <h3>
          <a href={`/jobs/${job.id}`} onClick={onFollow}>{job.title}</a>
        </h3>
        <p>{job.company}</p>
        <p>{job.location} · {job.type}</p>
      </div>

      <div className="public-job-row__side">
        {job.hasSalary && <strong>{job.salary}</strong>}
        <span>
          {formatPosted(job.postedAt)} · via{" "}
          <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer">{job.sourceLabel}</a>
        </span>
      </div>
    </li>
  );
}

function PublicHomePage({ onFollow }) {
  const listed = useQuery(api.jobs.listPublic);
  const [query, setQuery] = useState("");
  const [field, setField] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  const resultsRef = useRef(null);
  const listRef = useRef(null);

  // After "Show more jobs", continue from the first new job.
  useEffect(() => {
    if (shown > PAGE_SIZE) listRef.current?.children[shown - PAGE_SIZE]?.querySelector("a").focus();
  }, [shown]);

  const jobs = listed ?? [];
  const results = findJobs(jobs, { query, field });
  const fields = JOB_FIELDS.filter(({ label }) => findJobs(jobs, { field: label }).length > 0);

  function search(nextQuery, nextField) {
    setQuery(nextQuery);
    setField(nextField);
    setShown(PAGE_SIZE);
  }

  function handleSubmit(event) {
    event.preventDefault();
    resultsRef.current.focus();
  }

  function handleClear() {
    search("", "");
    resultsRef.current.focus();
  }

  return (
    <>
      <section className="public-search">
        <div className="public-search__inner">
          <h1 tabIndex={-1}>Find work in the Philippines</h1>
          <p>Read any listing and apply without a Tugma account.</p>

          <form role="search" onSubmit={handleSubmit}>
            <Search size={20} strokeWidth={1.8} aria-hidden="true" />
            <input
              type="search"
              aria-label="Search jobs"
              placeholder="Job title, skill or city"
              value={query}
              onChange={(event) => search(event.target.value, field)}
            />
            <button className="public-button" type="submit">Search</button>
          </form>
        </div>
      </section>

      <div className="public-browse">
        <nav className="public-fields" aria-label="Job fields">
          {[{ label: "" }, ...fields].map(({ label }) => (
            <button
              key={label}
              type="button"
              aria-pressed={field === label}
              onClick={() => search(query, label)}
            >
              {label || "All fields"}
            </button>
          ))}
        </nav>

        <section className="public-results" aria-busy={listed === undefined}>
          <div className="public-results__heading">
            <h2 ref={resultsRef} tabIndex={-1}>{field || "Newest jobs"}</h2>
            <p role="status">
              {listed === undefined
                ? <LoadingText>Loading jobs…</LoadingText>
                : `${results.length} ${results.length === 1 ? "job" : "jobs"}${results.length > 1 ? ", newest first" : ""}`}
            </p>
          </div>

          {results.length > 0 && (
            <ul ref={listRef}>
              {results.slice(0, shown).map((job) => (
                <JobRow key={job.id} job={job} onFollow={onFollow} />
              ))}
            </ul>
          )}

          {results.length > shown && (
            <button
              className="public-button public-button--outline public-results__more"
              type="button"
              onClick={() => setShown(shown + PAGE_SIZE)}
            >
              Show more jobs
            </button>
          )}

          {listed && results.length === 0 && (
            <div className="public-empty">
              {jobs.length === 0 ? (
                <>
                  <h3>No jobs to show right now</h3>
                  <p>New listings are added every day. Please check back tomorrow.</p>
                </>
              ) : (
                <>
                  <h3>No jobs match your search</h3>
                  <p>Try a shorter job title, or look in all fields.</p>
                  <button className="public-button public-button--outline" type="button" onClick={handleClear}>
                    Clear search
                  </button>
                </>
              )}
            </div>
          )}
        </section>
      </div>

      <section className="public-account">
        <div>
          <h2>See which jobs fit your skills</h2>
          <p>
            With a free account, Tugma compares each listing with the skills on your profile and
            keeps your saved jobs and applications in one place.
          </p>
        </div>
        <SignUpButton mode="modal">
          <button className="public-button" type="button">Create free account</button>
        </SignUpButton>
      </section>
    </>
  );
}

export default PublicHomePage;
