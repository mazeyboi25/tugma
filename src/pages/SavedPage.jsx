import { useState } from "react";
import { useQuery } from "convex/react";
import { Bookmark } from "lucide-react";

import { api } from "../../convex/_generated/api";
import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";
import SaveButton from "../components/jobs/SaveButton";
import LoadingText from "../components/layout/LoadingText";
import { useSavedJobs } from "../context/SavedJobsContext";
import "./SavedPage.css";

function SavedPage() {
  const [selectedJob, setSelectedJob] = useState(null);
  const { savedJobs } = useSavedJobs();
  const listed = useQuery(api.jobs.listSaved);
  const unlisted = savedJobs.filter(({ jobId }) => !listed?.some(({ id }) => id === jobId));

  return (
    <div className="saved-page">
      <header className="saved-page__header">
        <h1>Saved jobs</h1>
        <p>Jobs you've bookmarked, to compare or come back to.</p>
      </header>

      {listed === undefined && <p className="saved-page__loading" role="status"><LoadingText>Loading saved jobs…</LoadingText></p>}

      {listed?.length > 0 && (
        <div className="saved-page__grid">
          {listed.map((job) => <JobCard key={job.id} job={job} onOpen={setSelectedJob} />)}
        </div>
      )}

      {listed && unlisted.length > 0 && (
        <section className="saved-page__unlisted">
          <h2>No longer on Tugma</h2>
          <p>They may have closed, or Tugma can no longer check them. The original listing will tell you.</p>
          <ul>
            {unlisted.map(({ jobId, title, company, sourceUrl }) => (
              <li key={jobId}>
                <div>
                  <strong>{title ?? "A job you saved earlier"}</strong>
                  {company && <span>{company}</span>}
                  {sourceUrl && <a href={sourceUrl} target="_blank" rel="noopener noreferrer">See the original listing</a>}
                </div>
                <SaveButton job={{ id: jobId, title: title ?? "this job" }} />
              </li>
            ))}
          </ul>
        </section>
      )}

      {listed && savedJobs.length === 0 && (
        <div className="saved-page__empty">
          <div><Bookmark size={23} strokeWidth={1.6} /></div>
          <h2>Nothing saved yet.</h2>
          <p>Bookmark a job and it shows up here.</p>
        </div>
      )}

      <JobDetailDrawer job={selectedJob} onClose={() => setSelectedJob(null)} />
    </div>
  );
}

export default SavedPage;
