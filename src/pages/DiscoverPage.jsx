import {
  useMemo,
  useState,
} from "react";

import {
  Search,
  SlidersHorizontal,
} from "lucide-react";

import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";

import {
  useSavedJobs,
} from "../context/SavedJobsContext";

import { jobs } from "../data/jobs";

import "./DiscoverPage.css";

function DiscoverPage() {
  const [selectedJob, setSelectedJob] =
    useState(null);

  const [query, setQuery] =
    useState("");

  const [setupFilter, setSetupFilter] =
    useState("All");

  const {
    toggleSavedJob,
    isSaved,
  } = useSavedJobs();

  const filteredJobs = useMemo(() => {
    const normalized =
      query.trim().toLowerCase();

    return jobs.filter((job) => {
      const searchableText = [
        job.title,
        job.company,
        job.location,
        job.setup,
        ...job.skills,
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch =
        !normalized ||
        searchableText.includes(
          normalized
        );

      const matchesSetup =
        setupFilter === "All" ||
        job.setup === setupFilter;

      return (
        matchesSearch &&
        matchesSetup
      );
    });
  }, [
    query,
    setupFilter,
  ]);

  return (
    <div className="discover-page">
      <header className="discover-page__header">
        <div>
          <span>
            Skills-first discovery
          </span>

          <h1>
            Find something that fits.
          </h1>

          <p>
            Browse roles based on your skills,
            preferences and career direction.
          </p>
        </div>

        <button
          className="discover-page__filter-button"
          type="button"
        >
          <SlidersHorizontal
            size={15}
            strokeWidth={1.8}
          />

          Filters
        </button>
      </header>

      <label className="discover-search">
        <Search
          size={17}
          strokeWidth={1.8}
        />

        <input
          type="text"
          value={query}
          onChange={(event) =>
            setQuery(event.target.value)
          }
          placeholder="Search jobs, companies, locations or skills..."
        />

        {query && (
          <button
            type="button"
            onClick={() => setQuery("")}
          >
            Clear
          </button>
        )}
      </label>

      <div className="discover-filters">
        <span>
          Work setup
        </span>

        <div>
          {[
            "All",
            "Remote",
            "Hybrid",
            "On-site",
          ].map((setup) => (
            <button
              key={setup}
              type="button"
              className={
                setupFilter === setup
                  ? "discover-filter discover-filter--active"
                  : "discover-filter"
              }
              onClick={() =>
                setSetupFilter(setup)
              }
            >
              {setup}
            </button>
          ))}
        </div>
      </div>

      <div className="discover-page__results-heading">
        <strong>
          {filteredJobs.length}{" "}
          {filteredJobs.length === 1
            ? "opportunity"
            : "opportunities"}
        </strong>

        <span>
          Sorted by best match
        </span>
      </div>

      {filteredJobs.length > 0 ? (
        <div className="discover-page__grid">
          {filteredJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onOpen={setSelectedJob}
              onSave={toggleSavedJob}
            />
          ))}
        </div>
      ) : (
        <div className="discover-page__empty">
          <strong>
            No close matches found.
          </strong>

          <span>
            Try a broader job title,
            another skill, or a different
            work setup.
          </span>
        </div>
      )}

      <JobDetailDrawer
        job={selectedJob}
        onClose={() =>
          setSelectedJob(null)
        }
        onSave={toggleSavedJob}
        isSaved={
          selectedJob
            ? isSaved(selectedJob.id)
            : false
        }
      />
    </div>
  );
}

export default DiscoverPage;