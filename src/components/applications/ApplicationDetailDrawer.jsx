import { useState } from "react";

import {
  ArrowUpRight,
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  MapPin,
  X,
} from "lucide-react";

import { AnimatePresence } from "motion/react";

import "./ApplicationDetailDrawer.css";

import { useApplications } from "../../context/ApplicationsContext";
import Dialog from "../layout/Dialog";
import ApplicationForm from "./ApplicationForm";

function ApplicationDetailDrawer({
  application,
  onClose,
}) {
  return (
    <AnimatePresence>
      {application && (
        <ApplicationDetail
          key={application.id}
          application={application}
          onClose={onClose}
        />
      )}
    </AnimatePresence>
  );
}

function ApplicationDetail({
  application,
  onClose,
}) {
  const {
    withdrawApplication,
  } = useApplications();

  const [isDirty, setIsDirty] = useState(false);
  const [withdrawal, setWithdrawal] = useState("idle");

  function handleClose() {
    if (!isDirty || window.confirm("Close without saving your changes?")) onClose();
  }

  async function handleWithdraw() {
    if (withdrawal === "saving") return;
    const loses = isDirty ? " Your unsaved changes will be lost too." : "";
    if (!window.confirm(`Withdraw this application? You can't undo it.${loses}`)) return;

    setWithdrawal("saving");
    try {
      await withdrawApplication({ applicationId: application.id });
      onClose();
    } catch (error) {
      console.error("Failed to withdraw application:", error);
      setWithdrawal("failed");
    }
  }

  return (
          <Dialog
            className="application-detail"
            label={`${application.title} at ${application.company}`}
            onClose={handleClose}
            initial={{
              x: 35,
              opacity: 0,
            }}
            animate={{
              x: 0,
              opacity: 1,
            }}
            exit={{ x: 35, opacity: 0, transition: { duration: 0.16 } }}
            transition={{
              type: "spring",
              damping: 28,
              stiffness: 290,
            }}
          >
            <div className="application-detail__top">
              <span>Application details</span>

              <button type="button" onClick={handleClose} aria-label="Close">
                <X size={18} strokeWidth={1.8} />
              </button>
            </div>

            <div className="application-detail__company">
              <div>
                <BriefcaseBusiness size={20} strokeWidth={1.7} />
              </div>

              <span>{application.company}</span>
            </div>

            <h2>{application.title}</h2>

            <div className="application-detail__meta">
              <span>
                <MapPin size={14} strokeWidth={1.7} />

                {application.location}
              </span>

              {application.applyUrl && (
                <a href={application.applyUrl} target="_blank" rel="noopener noreferrer">
                  Open the application page
                  <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
                </a>
              )}
            </div>

            <div className="application-detail__status">
              <span>Current status</span>

              <strong>{application.status}</strong>
            </div>

            <section>
              <h3>Your tracker</h3>

              <ApplicationForm
                application={application}
                onDirtyChange={setIsDirty}
              />
            </section>

            <section>
              <h3>Application</h3>

              <div className="application-detail__info">
                <div>
                  <CalendarDays size={16} strokeWidth={1.7} />

                  <div>
                    <span>Applied</span>

                    <strong>{application.appliedAt}</strong>
                  </div>
                </div>

                <div>
                  <FileText size={16} strokeWidth={1.7} />

                  <div>
                    <span>Submitted</span>

                    <strong>{application.resume}</strong>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3>Timeline</h3>

              <div className="application-detail__timeline">
                {application.timeline.map((event, index) => (
                  <div key={event.id} className="application-event">
                    <div className="application-event__marker">
                      <span />

                      {index < application.timeline.length - 1 && <div />}
                    </div>

                    <div>
                      <strong>{event.label}</strong>

                      <span>{event.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
            {application.status !== "Withdrawn" && (
              <div className="application-detail__danger">
                <h3>No longer interested?</h3>

                <p>
                  This only updates your list in Tugma. To pull out, tell the
                  employer yourself.
                </p>

                <button type="button" aria-disabled={withdrawal === "saving"} onClick={handleWithdraw}>
                  {withdrawal === "saving" ? "Withdrawing…" : "Mark as withdrawn"}
                </button>

                <p role="alert">{withdrawal === "failed" && "That wasn't saved. Please try again."}</p>
              </div>
            )}
          </Dialog>
  );
}

export default ApplicationDetailDrawer;