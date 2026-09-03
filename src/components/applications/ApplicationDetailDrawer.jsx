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

function ApplicationDetailDrawer({
  application,
  onClose,
}) {
  return (
    <AnimatePresence>
      {application && (
        <>
          <motion.button
            type="button"
            className="application-detail__backdrop"
            onClick={onClose}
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
              <span>
                Application details
              </span>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close"
              >
                <X
                  size={18}
                  strokeWidth={1.8}
                />
              </button>
            </div>

            <div className="application-detail__company">
              <div>
                <BriefcaseBusiness
                  size={20}
                  strokeWidth={1.7}
                />
              </div>

              <span>
                {application.company}
              </span>
            </div>

            <h2>
              {application.title}
            </h2>

            <div className="application-detail__meta">
              <span>
                <MapPin
                  size={14}
                  strokeWidth={1.7}
                />

                {application.location}
              </span>

              <span>
                {application.setup}
              </span>
            </div>

            <div className="application-detail__status">
              <span>
                Current status
              </span>

              <strong>
                {application.status}
              </strong>
            </div>

            <section>
              <h3>
                Application
              </h3>

              <div className="application-detail__info">
                <div>
                  <CalendarDays
                    size={16}
                    strokeWidth={1.7}
                  />

                  <div>
                    <span>
                      Applied
                    </span>

                    <strong>
                      {application.appliedAt}
                    </strong>
                  </div>
                </div>

                <div>
                  <FileText
                    size={16}
                    strokeWidth={1.7}
                  />

                  <div>
                    <span>
                      Resume
                    </span>

                    <strong>
                      {application.resume}
                    </strong>
                  </div>
                </div>
              </div>
            </section>

            <section>
              <h3>
                Timeline
              </h3>

              <div className="application-detail__timeline">
                {application.timeline.map(
                  (
                    event,
                    index
                  ) => (
                    <div
                      key={event.id}
                      className="application-event"
                    >
                      <div className="application-event__marker">
                        <span />

                        {index <
                          application.timeline.length -
                            1 && (
                          <div />
                        )}
                      </div>

                      <div>
                        <strong>
                          {event.label}
                        </strong>

                        <span>
                          {event.date}
                        </span>
                      </div>
                    </div>
                  )
                )}
              </div>
            </section>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}

export default ApplicationDetailDrawer;