import { useEffect, useRef, useState } from "react";
import { SignUpButton } from "@clerk/react";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";

import { api } from "../../convex/_generated/api";
import CompanyLogo from "../components/jobs/CompanyLogo";
import LoadingText from "../components/layout/LoadingText";
import { formatPosted } from "../utils/formatPosted";
import { findJobs, JOB_FIELDS, JOB_SETUPS } from "../utils/publicJobs";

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
  const [filters, setFilters] = useState({ query: "", field: "", setup: "" });
  const [shown, setShown] = useState(PAGE_SIZE);
  const resultsRef = useRef(null);
  const listRef = useRef(null);

  // After "Show more jobs", continue from the first new job.
  useEffect(() => {
    if (shown > PAGE_SIZE) listRef.current?.children[shown - PAGE_SIZE]?.querySelector("a").focus();
  }, [shown]);

  const jobs = listed ?? [];
  const results = findJobs(jobs, filters);
  const fields = JOB_FIELDS.filter(({ label }) => findJobs(jobs, { field: label }).length > 0);

  function search(changes) {
    setFilters({ ...filters, ...changes });
    setShown(PAGE_SIZE);
  }

  function handleSubmit(event) {
    event.preventDefault();
    resultsRef.current.focus();
  }

  function startOver(setup) {
    search({ query: "", field: "", setup });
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
              value={filters.query}
              onChange={(event) => search({ query: event.target.value })}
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
              aria-pressed={filters.field === label}
              onClick={() => search({ field: label })}
            >
              {label || "All fields"}
            </button>
          ))}
        </nav>

        <section className="public-results" aria-busy={listed === undefined}>
          <div className="public-results__heading">
            <div>
              <h2 ref={resultsRef} tabIndex={-1}>{filters.query.trim() ? "Search results" : filters.field || "Newest jobs"}</h2>
              <p role="status">
                {listed === undefined
                  ? <LoadingText>Loading jobs…</LoadingText>
                  : `${results.length} ${results.length === 1 ? "job" : "jobs"}${results.length > 1 && !filters.query.trim() ? ", newest first" : ""}`}
              </p>
            </div>
            <select aria-label="Work setup" value={filters.setup} onChange={(event) => search({ setup: event.target.value })}>
              <option value="">Any setup</option>
              {JOB_SETUPS.map((setup) => <option key={setup}>{setup}</option>)}
            </select>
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
                  <p>Most jobs here are remote or office work for now. Try a shorter job title, or look through these.</p>
                  <button className="public-button" type="button" onClick={() => startOver("Remote")}>See remote jobs</button>
                  <button className="public-button public-button--outline" type="button" onClick={() => startOver("")}>See all jobs</button>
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
