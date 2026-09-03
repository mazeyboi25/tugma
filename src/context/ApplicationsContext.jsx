import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const ApplicationsContext = createContext(null);

const initialApplications = [
  {
    id: "application-bayan",
    jobId: "bayan-software",

    title: "Junior Software Engineer",
    company: "Bayan Systems",

    location: "Cebu City",
    setup: "Hybrid",
    salary: "₱35K – ₱48K",

    match: 84,

    resume: "Tugma Resume",

    status: "Viewed",

    appliedAt: "Sep 1, 2026",

    timeline: [
      {
        id: "sent",
        label: "Application sent",
        date: "Sep 1",
      },
      {
        id: "viewed",
        label: "Viewed by employer",
        date: "Sep 2",
      },
    ],
  },
];

export function ApplicationsProvider({
  children,
}) {
  const [
    applications,
    setApplications,
  ] = useState(initialApplications);

  const [
    pendingJob,
    setPendingJob,
  ] = useState(null);

  const [
    confirmationMessage,
    setConfirmationMessage,
  ] = useState("");

  const startApplication =
    useCallback((job) => {
      setPendingJob(job);
    }, []);

  const cancelApplication =
    useCallback(() => {
      setPendingJob(null);
    }, []);

  const hasApplied =
    useCallback(
      (jobId) => {
        return applications.some(
          (application) =>
            application.jobId === jobId &&
            application.status !== "Withdrawn"
        );
      },
      [applications]
    );

  const submitApplication =
    useCallback(
      (resume) => {
        if (!pendingJob) {
          return;
        }

        const alreadyApplied =
          applications.some(
            (application) =>
              application.jobId ===
                pendingJob.id &&
              application.status !==
                "Withdrawn"
          );

        if (alreadyApplied) {
          setPendingJob(null);
          return;
        }

        const today =
          new Intl.DateTimeFormat(
            "en-PH",
            {
              month: "short",
              day: "numeric",
              year: "numeric",
            }
          ).format(new Date());

        const newApplication = {
          id: `application-${Date.now()}`,

          jobId: pendingJob.id,

          title: pendingJob.title,
          company: pendingJob.company,

          location:
            pendingJob.location,

          setup:
            pendingJob.setup,

          salary:
            pendingJob.salary,

          match:
            pendingJob.match,

          resume,

          status: "Applied",

          appliedAt: today,

          timeline: [
            {
              id: "sent",
              label:
                "Application sent",
              date: today,
            },
          ],
        };

        setApplications(
          (current) => [
            newApplication,
            ...current,
          ]
        );

        setConfirmationMessage(
          `Application sent to ${pendingJob.company}`
        );

        setTimeout(() => {
          setConfirmationMessage("");
        }, 3200);

        setPendingJob(null);
      },
      [
        applications,
        pendingJob,
      ]
    );

    const withdrawApplication = useCallback((applicationId) => {
      const today = new Intl.DateTimeFormat("en-PH", {
        month: "short",
        day: "numeric",
      }).format(new Date());

      setApplications((current) =>
        current.map((application) => {
          if (application.id !== applicationId) {
            return application;
          }

          if (application.status === "Withdrawn") {
            return application;
          }

          return {
            ...application,

            status: "Withdrawn",

            timeline: [
              ...application.timeline,

              {
                id: `withdrawn-${Date.now()}`,

                label: "Application withdrawn",

                date: today,
              },
            ],
          };
        }),
      );
    }, []);

  const value = useMemo(
    () => ({
      applications,

      pendingJob,
      confirmationMessage,

      startApplication,
      cancelApplication,
      submitApplication,
      withdrawApplication,

      hasApplied,
    }),
    [
      applications,

      pendingJob,
      confirmationMessage,

      startApplication,
      cancelApplication,
      submitApplication,
      withdrawApplication,

      hasApplied,
    ]
  );

  return (
    <ApplicationsContext.Provider
      value={value}
    >
      {children}
    </ApplicationsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useApplications() {
  const context =
    useContext(
      ApplicationsContext
    );

  if (!context) {
    throw new Error(
      "useApplications must be used inside ApplicationsProvider"
    );
  }

  return context;
}