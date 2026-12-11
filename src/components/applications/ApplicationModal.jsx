import {
  ArrowUpRight,
  Check,
  X,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import {
  useApplications,
} from "../../context/ApplicationsContext";

import "./ApplicationModal.css";

function ApplicationModal() {
  const {
    pendingJob,
    cancelApplication,
    submitApplication,
    submitError,
    hasApplied,
  } = useApplications();

  const alreadyApplied =
    pendingJob
      ? hasApplied(pendingJob.id)
      : false;

  function handleCancel() {
    cancelApplication();
  }

  // The link opens the source's application page in a new tab (native navigation,
  // so popup blockers allow it); this records the application in the tracker.
  function handleContinue() {
    submitApplication();
  }

  return (
    <AnimatePresence>
      {pendingJob && (
        <>
          <motion.button
            type="button"
            className="application-modal__backdrop"
            aria-label="Close application"
            onClick={handleCancel}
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

          <motion.div
            className="application-modal"
            role="dialog"
            aria-modal="true"
            initial={{
              opacity: 0,
              y: 18,
              scale: 0.985,
            }}
            animate={{
              opacity: 1,
              y: 0,
              scale: 1,
            }}
            exit={{
              opacity: 0,
              y: 10,
              scale: 0.99,
            }}
            transition={{
              type: "spring",
              damping: 26,
              stiffness: 300,
            }}
          >
            <div className="application-modal__top">
              <div>
                <span>
                  Application
                </span>

                <h2>
                  {pendingJob.title}
                </h2>

                <p>
                  {pendingJob.company}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancel}
                aria-label="Close"
              >
                <X
                  size={18}
                  strokeWidth={1.8}
                />
              </button>
            </div>

            {alreadyApplied ? (
              <div className="application-modal__already">
                <div>
                  <Check
                    size={20}
                    strokeWidth={2}
                  />
                </div>

                <h3>
                  You already applied.
                </h3>

                <p>
                  You can track this
                  application from your
                  Applications workspace.
                </p>

                <button
                  type="button"
                  onClick={handleCancel}
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <p className="application-modal__helper">
                  Applications for this job are
                  handled on {pendingJob.sourceLabel}.
                  Tugma will add it to your
                  Applications so you can follow up.
                </p>

                <div className="application-modal__summary">
                  <div>
                    <span>
                      Match
                    </span>

                    <strong>
                      {pendingJob.match}%
                    </strong>
                  </div>

                  <div>
                    <span>
                      Setup
                    </span>

                    <strong>
                      {pendingJob.setup}
                    </strong>
                  </div>

                  <div>
                    <span>
                      Salary
                    </span>

                    <strong>
                      {pendingJob.salary}
                    </strong>
                  </div>
                </div>

                <div className="application-modal__footer">
                  <button
                    type="button"
                    className="application-modal__cancel"
                    onClick={handleCancel}
                  >
                    Not yet
                  </button>

                  <a
                    className="application-modal__submit"
                    href={pendingJob.applyUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={handleContinue}
                    onAuxClick={(event) => {
                      // Middle-click opens the page too, so record it the same way.
                      if (event.button === 1) handleContinue();
                    }}
                  >
                    Continue to{" "}
                    {pendingJob.sourceLabel}

                    <ArrowUpRight
                      size={15}
                      strokeWidth={1.8}
                    />
                  </a>
                </div>

                {submitError && (
                  <p
                    className="application-modal__error"
                    role="alert"
                  >
                    {submitError}{" "}
                    <button
                      type="button"
                      className="application-modal__retry"
                      onClick={handleContinue}
                    >
                      Try saving again
                    </button>
                  </p>
                )}

                <p className="application-modal__note">
                  Tugma doesn't send anything
                  to the employer for you.
                </p>
              </>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}

export default ApplicationModal;