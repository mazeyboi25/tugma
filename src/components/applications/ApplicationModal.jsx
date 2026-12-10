import {
  Check,
  FileText,
  X,
} from "lucide-react";

import {
  AnimatePresence,
  motion,
} from "motion/react";

import { useState } from "react";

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

  const [
    selectedResume,
    setSelectedResume,
  ] = useState("Tugma Resume");

  const alreadyApplied =
    pendingJob
      ? hasApplied(pendingJob.id)
      : false;

  function handleCancel() {
    setSelectedResume("Tugma Resume");
    cancelApplication();
  }

  async function handleSubmit() {
    if (await submitApplication(selectedResume)) {
      setSelectedResume("Tugma Resume");
    }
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
                <section className="application-modal__section">
                  <span className="application-modal__label">
                    Resume
                  </span>

                  <p className="application-modal__helper">
                    Choose what you
                    want to send with
                    this application.
                  </p>

                  <div className="application-modal__resumes">
                    {[
                      {
                        name:
                          "Tugma Resume",
                        description:
                          "Optimized from your Tugma profile",
                      },
                      {
                        name:
                          "Original Resume",
                        description:
                          "Your uploaded PDF resume",
                      },
                    ].map((resume) => {
                      const active =
                        selectedResume ===
                        resume.name;

                      return (
                        <button
                          key={resume.name}
                          type="button"
                          className={
                            active
                              ? "application-resume application-resume--active"
                              : "application-resume"
                          }
                          onClick={() =>
                            setSelectedResume(
                              resume.name
                            )
                          }
                        >
                          <div className="application-resume__icon">
                            <FileText
                              size={18}
                              strokeWidth={1.7}
                            />
                          </div>

                          <div>
                            <strong>
                              {resume.name}
                            </strong>

                            <span>
                              {
                                resume.description
                              }
                            </span>
                          </div>

                          <span className="application-resume__radio">
                            {active && (
                              <span />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>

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

                  <button
                    type="button"
                    className="application-modal__submit"
                    onClick={handleSubmit}
                  >
                    Send application
                  </button>
                </div>

                {submitError && (
                  <p
                    className="application-modal__error"
                    role="alert"
                  >
                    {submitError}
                  </p>
                )}

                <p className="application-modal__note">
                  Nothing will be
                  submitted until you
                  press Send application.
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