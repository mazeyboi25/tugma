import { useState } from "react";

import {
  Bookmark,
} from "lucide-react";

import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";

import {
  useSavedJobs,
} from "../context/SavedJobsContext";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

import "./SavedPage.css";

function SavedPage() {
  const [selectedJob, setSelectedJob] =
    useState(null);

  const {
    savedJobIds,
    toggleSavedJob,
    isSaved,
    isSavedJobsLoading,
  } = useSavedJobs();

  const liveJobs =
    useQuery(api.jobs.listOpen);

  const jobs = liveJobs ?? [];

  const savedJobs = jobs.filter(
    (job) =>
      savedJobIds.includes(job.id)
  );

  // Saved listings that have since closed (or were removed) can't render as cards.
  const unavailableIds =
    liveJobs === undefined
      ? []
      : savedJobIds.filter(
          (id) =>
            !jobs.some((job) => job.id === id)
        );

  const isLoading =
    liveJobs === undefined ||
    isSavedJobsLoading;

  return (
    <div className="saved-page">
      <header className="saved-page__header">
        <span>Bookmarks</span>

        <h1>Saved jobs</h1>

        <p>
          Keep the roles worth returning to in
          one quiet place.
        </p>
      </header>

      {unavailableIds.length > 0 && (
        <div className="saved-page__unavailable">
          <span>
            {unavailableIds.length === 1
              ? "1 saved listing is no longer available."
              : `${unavailableIds.length} saved listings are no longer available.`}
          </span>

          <button
            type="button"
            onClick={() =>
              unavailableIds.forEach((id) =>
                toggleSavedJob({ id })
              )
            }
          >
            Remove
          </button>
        </div>
      )}

      {isLoading ? (
        <p className="saved-page__loading">
          Loading saved jobs…
        </p>
      ) : savedJobs.length > 0 ? (
        <div className="saved-page__grid">
          {savedJobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              onOpen={setSelectedJob}
              onSave={toggleSavedJob}
            />
          ))}
        </div>
      ) : (
        <div className="saved-page__empty">
          <div>
            <Bookmark
              size={23}
              strokeWidth={1.6}
            />
          </div>

          <h2>
            Nothing saved yet.
          </h2>

          <p>
            Bookmark roles you want to compare
            or come back to later.
          </p>
        </div>
      )}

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

export default SavedPage;