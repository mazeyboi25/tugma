import {
  createContext,
  useContext,
  useMemo,
  useState,
} from "react";

const SavedJobsContext = createContext(null);

export function SavedJobsProvider({
  children,
}) {
  const [savedJobIds, setSavedJobIds] =
    useState([]);

  function toggleSavedJob(job) {
    setSavedJobIds((current) => {
      if (current.includes(job.id)) {
        return current.filter(
          (id) => id !== job.id
        );
      }

      return [
        ...current,
        job.id,
      ];
    });
  }

  function isSaved(jobId) {
    return savedJobIds.includes(jobId);
  }

  const value = useMemo(
    () => ({
      savedJobIds,
      toggleSavedJob,
      isSaved,
    }),
    [savedJobIds]
  );

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}

export function useSavedJobs() {
  const context =
    useContext(SavedJobsContext);

  if (!context) {
    throw new Error(
      "useSavedJobs must be used inside SavedJobsProvider"
    );
  }

  return context;
}