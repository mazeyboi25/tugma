import {
  useEffect,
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

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

import { jobIdFromPath, PAGE_PATHS } from "../utils/pages";
import { searchable } from "../utils/publicJobs";

import "./DiscoverPage.css";

function DiscoverPage() {
  const liveJobs =
    useQuery(api.jobs.listOpen);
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
  useEffect(() => {
    if (linkedJob !== undefined && jobIdFromPath(window.location.pathname)) window.history.replaceState(null, "", PAGE_PATHS.Discover);
  }, [linkedJob]);

  const [query, setQuery] =
    useState("");

  const [setupFilter, setSetupFilter] =
    useState("All");

  // Salaries come in different currencies and periods, so filter on whether one is listed.
  const [salaryListedOnly, setSalaryListedOnly] =
    useState(false);

  const [locationFilter, setLocationFilter] =
    useState("All");

  const {
    toggleSavedJob,
    isSaved,
  } = useSavedJobs();

  const jobs = useMemo(
    () => liveJobs ?? [],
    [liveJobs]
  );

  const locations = [
    "All",
    ...new Set(
      jobs.map((job) => job.location)
    ),
  ];

  const filteredJobs = useMemo(() => {
    const normalized =
      searchable(query.trim());

    return jobs.filter((job) => {
      const searchableText = searchable([
        job.title,
        job.company,
        job.location,
        job.setup,
        ...job.tags,
        ...job.skills,
      ].join(" "));

      const matchesSearch =
        !normalized ||
        searchableText.includes(
          normalized
        );

      const matchesSetup =
        setupFilter === "All" ||
        job.setup === setupFilter;

      const matchesLocation =
        locationFilter === "All" ||
        job.location === locationFilter;

      const matchesSalary =
        !salaryListedOnly ||
        job.hasSalary;

      return (
        matchesSearch &&
        matchesSetup &&
        matchesLocation &&
        matchesSalary
      );
    });
  }, [
    jobs,
    query,
    setupFilter,
    locationFilter,
    salaryListedOnly,
  ]);

  return (
    <div className="discover-page">
      <header className="discover-page__header">
        <div>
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

      {linkedJob === null && (
        <p className="discover-page__notice" role="status">
          That job is no longer listed. Here are the jobs open now.
        </p>
      )}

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

      <div className="discover-advanced">
        <label>
          <span>
            Location
          </span>

          <select
            value={locationFilter}
            onChange={(event) =>
              setLocationFilter(
                event.target.value
              )
            }
          >
            {locations.map((location) => (
              <option
                key={location}
                value={location}
              >
                {location}
              </option>
            ))}
          </select>
        </label>

        <label>
          <span>
            Salary
          </span>

          <select
            value={salaryListedOnly ? "listed" : "any"}
            onChange={(event) =>
              setSalaryListedOnly(
                event.target.value === "listed"
              )
            }
          >
            <option value="any">
              Any
            </option>

            <option value="listed">
              Salary listed
            </option>
          </select>
        </label>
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
          {liveJobs === undefined ? (
            <strong>
              Loading listings…
            </strong>
          ) : jobs.length === 0 ? (
            <>
              <strong>
                No listings yet.
              </strong>

              <span>
                Tugma refreshes real
                jobs open to the Philippines
                every day. Check back
                soon.
              </span>
            </>
          ) : (
            <>
              <strong>
                No close matches found.
              </strong>

              <span>
                Try a broader job title,
                another location, lower salary,
                or different work setup.
              </span>
            </>
          )}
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