import {
  ArrowRight,
  Clock3,
} from "lucide-react";

import { motion } from "motion/react";
import { useState } from "react";

import MatchOverview from "../components/dashboard/MatchOverview";
import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";

import { useSavedJobs } from "../context/SavedJobsContext";
import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

import "./ForYouPage.css";

function ForYouPage() {
  const [selectedJob, setSelectedJob] = useState(null);
  const liveJobs = useQuery(api.jobs.listOpen);
  const jobs = liveJobs ?? [];

  const {
    toggleSavedJob,
    isSaved,
  } = useSavedJobs();

  return (
    <div className="for-you">
      <motion.header
        className="for-you__header"
        initial={{
          opacity: 0,
          y: 7,
        }}
        animate={{
          opacity: 1,
          y: 0,
        }}
        transition={{
          duration: 0.35,
        }}
      >
        <div>
          <span className="for-you__eyebrow">
            Wednesday · September 2
          </span>

          <h1>
            Good evening, Kyle.
          </h1>

          <p>
            A few roles fit your profile unusually well today.
          </p>
        </div>

        <div className="for-you__quiet-note">
          <Clock3
            size={14}
            strokeWidth={1.8}
          />

          Last refreshed a few minutes ago
        </div>
      </motion.header>

      <MatchOverview />

      <section className="for-you__jobs">
        <div className="for-you__section-heading">
          <div>
            <span>Recommended</span>

            <h2>
              Made for your skills
            </h2>
          </div>

          <button type="button">
            See all jobs

            <ArrowRight
              size={14}
              strokeWidth={1.8}
            />
          </button>
        </div>

        {liveJobs?.length === 0 && (
          <p className="for-you__empty">
            No listings right now. Tugma refreshes
            real remote jobs open to the Philippines
            every few hours.
          </p>
        )}

        <div className="for-you__job-grid">
          {jobs.slice(0, 3).map((job, index) => (
            <motion.div
              key={job.id}
              initial={{
                opacity: 0,
                y: 12,
              }}
              animate={{
                opacity: 1,
                y: 0,
              }}
              transition={{
                delay: 0.1 + index * 0.06,
                duration: 0.36,
              }}
            >
              <JobCard
                job={job}
                onOpen={setSelectedJob}
                onSave={toggleSavedJob}
              />
            </motion.div>
          ))}
        </div>
      </section>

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

export default ForYouPage;