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

const SavedJobsContext =
  createContext(null);

export function SavedJobsProvider({
  children,
}) {
  const convexSavedJobs =
    useQuery(
      api.savedJobs.current
    );

  const toggleSavedJobInConvex =
    useMutation(
      api.savedJobs.toggle
    );

  const savedJobIds =
    useMemo(() => {
      if (!convexSavedJobs) {
        return [];
      }

      return convexSavedJobs.map(
        (savedJob) =>
          savedJob.jobId
      );
    }, [convexSavedJobs]);

  const toggleSavedJob =
    useCallback(
      async (job) => {
        try {
          await toggleSavedJobInConvex({
            jobId: job.id,
          });
        } catch (error) {
          console.error(
            "Failed to toggle saved job:",
            error
          );
        }
      },
      [toggleSavedJobInConvex]
    );

  const isSaved =
    useCallback(
      (jobId) => {
        return savedJobIds.includes(
          jobId
        );
      },
      [savedJobIds]
    );

  const value =
    useMemo(
      () => ({
        savedJobIds,

        toggleSavedJob,

        isSaved,

        isSavedJobsLoading:
          convexSavedJobs ===
          undefined,
      }),
      [
        savedJobIds,
        toggleSavedJob,
        isSaved,
        convexSavedJobs,
      ]
    );

  return (
    <SavedJobsContext.Provider
      value={value}
    >
      {children}
    </SavedJobsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSavedJobs() {
  const context =
    useContext(
      SavedJobsContext
    );

  if (!context) {
    throw new Error(
      "useSavedJobs must be used inside SavedJobsProvider"
    );
  }

  return context;
}