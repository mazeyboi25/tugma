import {
  createContext,
  useCallback,
  useContext,
  useMemo,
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

  // These reject on failure so the panel can say so.
  const submitApplication =
    useMutation(
      api.applications.submit
    );

  const updateApplication =
    useMutation(
      api.applications.update
    );

  const withdrawApplication =
    useMutation(
      api.applications.withdraw
    );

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

  const value =
    useMemo(
      () => ({
        applications,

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