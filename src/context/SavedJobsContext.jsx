import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

const SavedJobsContext = createContext(null);

export function SavedJobsProvider({ children }) {
  const [savedJobIds, setSavedJobIds] = useState([]);

  const toggleSavedJob = useCallback((job) => {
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
  }, []);

  const isSaved = useCallback(
    (jobId) => {
      return savedJobIds.includes(jobId);
    },
    [savedJobIds]
  );

  const value = useMemo(
    () => ({
      savedJobIds,
      toggleSavedJob,
      isSaved,
    }),
    [
      savedJobIds,
      toggleSavedJob,
      isSaved,
    ]
  );

  return (
    <SavedJobsContext.Provider value={value}>
      {children}
    </SavedJobsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSavedJobs() {
  const context = useContext(SavedJobsContext);

  if (!context) {
    throw new Error(
      "useSavedJobs must be used inside SavedJobsProvider"
    );
  }

  return context;
}