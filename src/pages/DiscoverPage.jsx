import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import {
  Search,
} from "lucide-react";

import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";
import LoadingText from "../components/layout/LoadingText";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

import { jobIdFromPath, PAGE_PATHS } from "../utils/pages";
import { findJobs, JOB_FIELDS, JOB_SETUPS } from "../utils/publicJobs";
import { useMatchedJobs } from "../utils/useMatchedJobs";

import "./DiscoverPage.css";

const PAGE_SIZE = 24;

function DiscoverPage() {
  const liveJobs =
    useMatchedJobs();
  const [selectedJob, setSelectedJob] =
    useState(null);

  // A job's own address, such as one opened before signing in, opens that job here.
  const [linkedJobId] =
    useState(() => jobIdFromPath(window.location.pathname));
  const linkedJob =
    useQuery(api.jobs.get, linkedJobId ? { id: linkedJobId } : "skip");
  const [linkOpened, setLinkOpened] =
    useState(false);

  if (linkedJob && !linkOpened) {
    setLinkOpened(true);
    setSelectedJob(linkedJob);
  }

  // The address has done its job once the listing is open, unless the person has already moved on.
  // Before the panel opens, because that adds an entry of its own for the Back button.
  useLayoutEffect(() => {
    if (linkedJob !== undefined && jobIdFromPath(window.location.pathname)) window.history.replaceState(null, "", PAGE_PATHS.Discover);
  }, [linkedJob]);

  const [filters, setFilters] =
    useState({ query: "", field: "", setup: "", salaryListed: false });

  const [shown, setShown] =
    useState(PAGE_SIZE);

  const gridRef =
    useRef(null);

  // After "Show more jobs", continue from the first new job.
  useEffect(() => {
    if (shown > PAGE_SIZE) gridRef.current?.children[shown - PAGE_SIZE]?.querySelector("h3 button").focus();
  }, [shown]);

  const jobs =
    liveJobs ?? [];

  const results =
    findJobs(jobs, filters).filter((job) =>
      !filters.salaryListed || job.hasSalary
    );

  function filter(changes) {
    setFilters({ ...filters, ...changes });
    setShown(PAGE_SIZE);
  }

  return (
    <div className="discover-page">
      <header className="discover-page__header">
        <h1>
          Find something that fits.
        </h1>

        <p>
          Every open job on Tugma, with the best matches for your skills first.
        </p>
      </header>

      {linkedJob === null && (
        <p className="discover-page__notice" role="status">
          That job is no longer listed. Here are the jobs open now.
        </p>
      )}

      <label className="discover-search">
        <Search
          size={17}
          strokeWidth={1.8}
          aria-hidden="true"
        />

        <input
          type="search"
          aria-label="Search jobs"
          value={filters.query}
          onChange={(event) =>
            filter({ query: event.target.value })
          }
          placeholder="Job title, company, skill or city"
        />
      </label>

      <div className="discover-filters">
        <div role="group" aria-label="Work setup">
          {["", ...JOB_SETUPS].map((setup) => (
            <button
              key={setup}
              type="button"
              className="discover-filter"
              aria-pressed={filters.setup === setup}
              onClick={() =>
                filter({ setup })
              }
            >
              {setup || "Any setup"}
            </button>
          ))}
        </div>

        <select
          aria-label="Job field"
          value={filters.field}
          onChange={(event) =>
            filter({ field: event.target.value })
          }
        >
          <option value="">
            All fields
          </option>

          {JOB_FIELDS.map(({ label }) => (
            <option key={label} value={label}>
              {label}
            </option>
          ))}
        </select>

        <label className="discover-filters__check">
          <input
            type="checkbox"
            checked={filters.salaryListed}
            onChange={(event) =>
              filter({ salaryListed: event.target.checked })
            }
          />

          Shows salary
        </label>
      </div>

      <p className="discover-page__count" role="status">
        {liveJobs === undefined
          ? <LoadingText>Loading jobs…</LoadingText>
          : `${results.length} ${results.length === 1 ? "job" : "jobs"}`}
      </p>

      {results.length > 0 && (
        <div className="discover-page__grid" ref={gridRef}>
          {results.slice(0, shown).map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onOpen={setSelectedJob}
            />
          ))}
        </div>
      )}

      {results.length > shown && (
        <button
          className="discover-page__more"
          type="button"
          onClick={() => setShown(shown + PAGE_SIZE)}
        >
          Show more jobs
        </button>
      )}

      {liveJobs && results.length === 0 && (
        <div className="discover-page__empty">
          <strong>
            {jobs.length === 0 ? "No jobs to show right now." : "No jobs match your search."}
          </strong>

          <span>
            {jobs.length === 0
              ? "New listings are added every day. Please check back tomorrow."
              : "Try a shorter job title, or remove a filter."}
          </span>
        </div>
      )}

      <JobDetailDrawer
        job={selectedJob}
        onClose={() =>
          setSelectedJob(null)
        }
      />
    </div>
  );
}

export default DiscoverPage;
