import {
  ArrowUpRight,
  BriefcaseBusiness,
} from "lucide-react";

import {
  useApplications,
} from "../context/ApplicationsContext";

import "./ApplicationsPage.css";

import ApplicationPipeline from "../components/applications/ApplicationPipeline";

import { useState } from "react";
import ApplicationDetailDrawer from "../components/applications/ApplicationDetailDrawer";
import { followUpLabel, isFollowUpDue, todayISO } from "../utils/applications";

function ApplicationsPage() {
  const [
    selectedId,
    setSelectedId
  ] = useState(null);

  const {
    applications,
    isApplicationsLoading,
  } = useApplications();

  const today = todayISO();

  const openCount =
    applications.filter(
      ({ status }) =>
        status !== "Withdrawn" && status !== "Not selected"
    ).length;

  const dueCount =
    applications.filter((application) => isFollowUpDue(application, today)).length;

  return (
    <div className="applications-page">
      <header className="applications-page__header">
        <h1>Applications</h1>

        <p>Keep track of where you've applied and what happens next.</p>
      </header>

      <ApplicationPipeline applications={applications} />

      <div className="applications-page__summary">
        <div>
          <strong>{applications.length}</strong>

          <span>Total</span>
        </div>

        <div>
          <strong>{openCount}</strong>

          <span>Still open</span>
        </div>

        <div>
          <strong>{dueCount}</strong>

          <span>Follow-ups due</span>
        </div>
      </div>

      <section className="applications-page__list">
        <div className="applications-page__list-heading">
          <h2>Recent applications</h2>

          <span>Latest first</span>
        </div>

        {applications.length > 0 ? (
          applications.map((application) => (
            <button
              key={application.id}
              type="button"
              className="application-row"
              onClick={() => setSelectedId(application.id)}
            >
              <div className="application-row__logo">
                <BriefcaseBusiness size={17} strokeWidth={1.7} />
              </div>

              <div className="application-row__identity">
                <strong>{application.title}</strong>

                <span>{application.company}</span>
              </div>

              <div className="application-row__details">
                <span>Applied {application.appliedAt}</span>

                {followUpLabel(application, today) && (
                  <small className={isFollowUpDue(application, today) ? "application-row__due" : undefined}>
                    {followUpLabel(application, today)}
                  </small>
                )}
              </div>

              <span
                className={`application-status application-status--${application.status.toLowerCase().replace(" ", "-")}`}
              >
                {application.status}
              </span>

              <ArrowUpRight size={16} strokeWidth={1.7} />
            </button>
          ))
        ) : (
          <div className="applications-page__empty">
            {isApplicationsLoading ? "Loading your applications…" : "No applications yet. Apply to a job from Discover and it shows up here."}
          </div>
        )}
      </section>
      <ApplicationDetailDrawer
        application={applications.find(({ id }) => id === selectedId)}
        onClose={() => setSelectedId(null)}
      />
    </div>
  );
}

export default ApplicationsPage;