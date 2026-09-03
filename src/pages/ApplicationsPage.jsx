import {
  ArrowUpRight,
  BriefcaseBusiness,
} from "lucide-react";

import {
  useApplications,
} from "../context/ApplicationsContext";

import "./ApplicationsPage.css";

function ApplicationsPage() {
  const {
    applications,
  } = useApplications();

  const viewedCount =
    applications.filter(
      (application) =>
        application.status === "Viewed"
    ).length;

  const interviewCount =
    applications.filter(
      (application) =>
        application.status === "Interview"
    ).length;

  return (
    <div className="applications-page">
      <header className="applications-page__header">
        <span>
          Job search
        </span>

        <h1>
          Applications
        </h1>

        <p>
          Keep track of where you've
          applied and what happens next.
        </p>
      </header>

      <div className="applications-page__summary">
        <div>
          <strong>
            {applications.length}
          </strong>

          <span>
            Total
          </span>
        </div>

        <div>
          <strong>
            {viewedCount}
          </strong>

          <span>
            Viewed
          </span>
        </div>

        <div>
          <strong>
            {interviewCount}
          </strong>

          <span>
            Interviews
          </span>
        </div>
      </div>

      <section className="applications-page__list">
        <div className="applications-page__list-heading">
          <h2>
            Recent applications
          </h2>

          <span>
            Latest first
          </span>
        </div>

        {applications.length > 0 ? (
          applications.map(
            (application) => (
              <button
                key={application.id}
                type="button"
                className="application-row"
              >
                <div className="application-row__logo">
                  <BriefcaseBusiness
                    size={17}
                    strokeWidth={1.7}
                  />
                </div>

                <div className="application-row__identity">
                  <strong>
                    {application.title}
                  </strong>

                  <span>
                    {application.company}
                  </span>
                </div>

                <div className="application-row__details">
                  <span>
                    {application.appliedAt}
                  </span>

                  <small>
                    Applied
                  </small>
                </div>

                <span
                  className={`application-status application-status--${application.status.toLowerCase()}`}
                >
                  {application.status}
                </span>

                <ArrowUpRight
                  size={16}
                  strokeWidth={1.7}
                />
              </button>
            )
          )
        ) : (
          <div className="applications-page__empty">
            No applications yet.
          </div>
        )}
      </section>
    </div>
  );
}

export default ApplicationsPage;