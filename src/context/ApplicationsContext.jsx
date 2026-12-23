import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import {
  useMutation,
  useQuery,
} from "convex/react";

import {
  api,
} from "../../convex/_generated/api";

const ApplicationsContext =
  createContext(null);

export function ApplicationsProvider({
  children,
}) {
  const convexApplications =
    useQuery(
      api.applications.current
    );

  const submitToConvex =
    useMutation(
      api.applications.submit
    );

  // Rejects on failure so the form can say so.
  const updateApplication =
    useMutation(
      api.applications.update
    );

  const withdrawFromConvex =
    useMutation(
      api.applications.withdraw
    );

  const [
    pendingJob,
    setPendingJob,
  ] = useState(null);

  const [
    confirmationMessage,
    setConfirmationMessage,
  ] = useState("");

  const [
    submitError,
    setSubmitError,
  ] = useState("");

  const applications =
    useMemo(() => {
      if (!convexApplications) {
        return [];
      }

      return convexApplications.map(
        (application) => ({
          ...application,

          /*
           * Existing Tugma components
           * expect application.id.
           */
          id: application._id,
        })
      );
    }, [convexApplications]);

  const startApplication =
    useCallback((job) => {
      setSubmitError("");
      setPendingJob(job);
    }, []);

  const cancelApplication =
    useCallback(() => {
      setSubmitError("");
      setPendingJob(null);
    }, []);

  const hasApplied =
    useCallback(
      (jobId) => {
        return applications.some(
          (application) =>
            application.jobId ===
              jobId &&
            application.status !==
              "Withdrawn"
        );
      },
      [applications]
    );

  const submitApplication =
    useCallback(
      async () => {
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

        const company =
          pendingJob.company;

        try {
          await submitToConvex({
            jobId:
              pendingJob.id,
          });

          setConfirmationMessage(
            `${company} added to your Applications`
          );

          setTimeout(() => {
            setConfirmationMessage("");
          }, 3200);

          setPendingJob(null);

          return true;
        } catch (error) {
          console.error(
            "Failed to submit application:",
            error
          );

          setSubmitError(
            `The ${pendingJob.sourceLabel} page opened, but we couldn't add this job to your Applications. It may have closed.`
          );

          return false;
        }
      },
      [
        applications,
        pendingJob,
        submitToConvex,
      ]
    );

  const withdrawApplication =
    useCallback(
      async (
        applicationId
      ) => {
        try {
          await withdrawFromConvex({
            applicationId,
          });
        } catch (error) {
          console.error(
            "Failed to withdraw application:",
            error
          );
        }
      },
      [
        withdrawFromConvex,
      ]
    );

  const value =
    useMemo(
      () => ({
        applications,

        pendingJob,

        confirmationMessage,

        submitError,

        startApplication,

        cancelApplication,

        submitApplication,

        updateApplication,

        withdrawApplication,

        hasApplied,

        isApplicationsLoading:
          convexApplications ===
          undefined,
      }),
      [
        applications,

        pendingJob,

        confirmationMessage,

        submitError,

        startApplication,

        cancelApplication,

        submitApplication,

        updateApplication,

        withdrawApplication,

        hasApplied,

        convexApplications,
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