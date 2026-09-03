import {
  Check,
} from "lucide-react";

import "./ApplicationPipeline.css";

const stages = [
  "Applied",
  "Viewed",
  "Interview",
  "Offer",
];

function ApplicationPipeline({
  applications,
}) {
  return (
    <div className="application-pipeline">
      {stages.map(
        (stage, index) => {
          const count =
            applications.filter(
              (application) =>
                application.status ===
                stage
            ).length;

          return (
            <div
              key={stage}
              className="application-pipeline__stage"
            >
              <div className="application-pipeline__top">
                <div className="application-pipeline__number">
                  {count > 0 ? (
                    <Check
                      size={13}
                      strokeWidth={2}
                    />
                  ) : (
                    index + 1
                  )}
                </div>

                {index <
                  stages.length - 1 && (
                  <div className="application-pipeline__line" />
                )}
              </div>

              <strong>
                {stage}
              </strong>

              <span>
                {count}{" "}
                {count === 1
                  ? "application"
                  : "applications"}
              </span>
            </div>
          );
        }
      )}
    </div>
  );
}

export default ApplicationPipeline;