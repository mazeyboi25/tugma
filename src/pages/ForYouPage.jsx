import { ArrowRight } from "lucide-react";
import { useUser } from "@clerk/react";

import { motion } from "motion/react";
import { useRef, useState } from "react";

import MatchOverview from "../components/dashboard/MatchOverview";
import WorkForm from "../components/dashboard/WorkForm";
import JobCard from "../components/jobs/JobCard";
import JobDetailDrawer from "../components/jobs/JobDetailDrawer";

import { useProfile } from "../context/ProfileContext";
import { fitSettings } from "../utils/publicJobs";
import { useMatchedJobs } from "../utils/useMatchedJobs";

import "./ForYouPage.css";

function greeting(hour) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

// Says what the list shows, given every match and those that also fit the person's settings.
function explainList(roles, matches, best) {
  if (best[0]?.role) return `Jobs you want come first: ${roles.join(", ")}.`;
  if (matches.length > 0 && best.length === 0) return "None of today's matches fit your settings.";

  const wanted = `“${roles.join("” or “")}”`;
  return `${matches[0]?.role ? `No job for ${wanted} fits your settings` : `No open job title fits ${wanted}`} today, `
    + (best[0]?.titleFit ? "so the closest job titles come first." : `so these are ${best.length > 0 ? "closest to your skills" : "the newest"}.`);
}

function ForYouPage({ onNavigate }) {
  const { user } = useUser();
  const now = new Date();
  const today = now.toLocaleDateString("en-PH", { weekday: "long", month: "long", day: "numeric" });
  const [selectedJob, setSelectedJob] = useState(null);
  const headingRef = useRef(null);

  const { profile: { preferences } } = useProfile();
  const { roles } = preferences;
  const liveJobs = useMatchedJobs();
  const jobs = liveJobs ?? [];
  const matches = jobs.filter((job) => job.titleFit > 0 || job.match > 0);
  const best = fitSettings(matches, preferences);
  const leftOut = matches.length - best.length;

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
          <h1>
            {greeting(now.getHours())}{user?.firstName ? `, ${user.firstName}` : ""}.
          </h1>

          <p>
            {today}
            {liveJobs ? ` · ${liveJobs.length} open jobs` : ""}
          </p>
        </div>
      </motion.header>

      {roles.length === 0
        ? <WorkForm onSaved={() => headingRef.current?.focus()} />
        : <MatchOverview onNavigate={onNavigate} />}

      <section className="for-you__jobs">
        <div className="for-you__section-heading">
          <div>
            <h2 ref={headingRef} tabIndex={-1}>
              {matches.length > 0 ? "Best matches for you" : "Newest jobs"}
            </h2>

            {roles.length > 0 && jobs.length > 0 && (
              <p>
                {explainList(roles, matches, best)}{" "}
                <button type="button" onClick={() => onNavigate("Profile")}>Change jobs</button>
              </p>
            )}
            {leftOut > 0 && (
              <p>
                Your settings leave out {leftOut} {leftOut === 1 ? "match" : "matches"}.{" "}
                <button type="button" onClick={() => onNavigate("Settings")}>Change settings</button>
              </p>
            )}
          </div>

          <button type="button" onClick={() => onNavigate?.("Discover")}>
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
            real jobs open to the Philippines
            every day.
          </p>
        )}

        <div className="for-you__job-grid">
          {(matches.length > 0 ? best : jobs).slice(0, 6).map((job, index) => (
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
              />
            </motion.div>
          ))}
        </div>
      </section>

      <JobDetailDrawer
        job={selectedJob}
        onClose={() => setSelectedJob(null)}
      />
    </div>
  );
}

export default ForYouPage;