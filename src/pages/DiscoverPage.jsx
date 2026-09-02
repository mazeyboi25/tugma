import { useState } from "react";

import {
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

  const {
    toggleSavedJob,
    isSaved,
  } = useSavedJobs();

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

      <div className="discover-page__results-heading">
        <strong>
          {jobs.length} opportunities
        </strong>

        <span>
          Sorted by best match
        </span>
      </div>

      <div className="discover-page__grid">
        {jobs.map((job) => (
          <JobCard
            key={job.id}
            job={job}
            onOpen={setSelectedJob}
            onSave={toggleSavedJob}
          />
        ))}
      </div>

      <JobDetailDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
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