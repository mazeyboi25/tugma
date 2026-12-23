import { useEffect, useRef, useState } from "react";

import {
  BriefcaseBusiness,
  CalendarDays,
  FileText,
  MapPin,
  X,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import "./ApplicationDetailDrawer.css";

import { useApplications } from "../../context/ApplicationsContext";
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
  const closeButton = useRef(null);

  // Move focus into the panel, and back to the row that opened it afterwards.
  useEffect(() => {
    const opener = document.activeElement;
    closeButton.current?.focus();
    return () => opener?.focus?.();
  }, []);

  function handleClose() {
    if (!isDirty || window.confirm("Close without saving your changes?")) onClose();
  }

  return (
        <>
          <motion.button
            type="button"
            tabIndex={-1}
            className="application-detail__backdrop"
            onClick={handleClose}
            aria-label="Close application"
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            exit={{
              opacity: 0,
            }}
          />

          <motion.aside
            className="application-detail"
            role="dialog"
            aria-label={`${application.title} at ${application.company}`}
            onKeyDown={(event) => {
              if (event.key === "Escape") handleClose();
            }}
            initial={{
              x: 35,
              opacity: 0,
            }}
            animate={{
              x: 0,
              opacity: 1,
            }}
            exit={{
              x: 30,
              opacity: 0,
            }}
            transition={{
              type: "spring",
              damping: 28,
              stiffness: 290,
            }}
          >
            <div className="application-detail__top">
              <span>Application details</span>

              <button ref={closeButton} type="button" onClick={handleClose} aria-label="Close">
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

              <span>{application.setup}</span>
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
                  Withdrawing removes this application from your active
                  pipeline.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    withdrawApplication(application.id);

                    onClose();
                  }}
                >
                  Withdraw application
                </button>
              </div>
            )}
          </motion.aside>
        </>
  );
}

export default ApplicationDetailDrawer;