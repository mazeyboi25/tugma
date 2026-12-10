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

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

import "./DiscoverPage.css";

function DiscoverPage() {
  const liveJobs =
    useQuery(api.jobs.listOpen);
  const [selectedJob, setSelectedJob] =
    useState(null);

  const [query, setQuery] =
    useState("");

  const [setupFilter, setSetupFilter] =
    useState("All");

  const [minimumSalary, setMinimumSalary] =
    useState(0);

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

      const matchesLocation =
        locationFilter === "All" ||
        job.location === locationFilter;

      const matchesSalary =
        job.salaryMax >= minimumSalary;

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
    minimumSalary,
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
            Minimum salary
          </span>

          <select
            value={minimumSalary}
            onChange={(event) =>
              setMinimumSalary(
                Number(event.target.value)
              )
            }
          >
            <option value={0}>
              Any salary
            </option>

            <option value={25000}>
              ₱25K+
            </option>

            <option value={30000}>
              ₱30K+
            </option>

            <option value={35000}>
              ₱35K+
            </option>

            <option value={40000}>
              ₱40K+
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
                Every job on Tugma is posted
                by an employer we've verified,
                so new roles appear as
                companies join.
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