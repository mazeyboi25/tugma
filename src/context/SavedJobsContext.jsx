import { createContext, useContext, useMemo } from "react";
import { useMutation, useQuery } from "convex/react";

import { api } from "../../convex/_generated/api";

const SavedJobsContext = createContext(null);

export function SavedJobsProvider({ children }) {
  const savedJobs = useQuery(api.savedJobs.current);
  const toggleSavedJob = useMutation(api.savedJobs.toggle); // rejects on failure so the button can say so

  const value = useMemo(
    () => ({ savedJobs: savedJobs ?? [], toggleSavedJob, isSavedJobsLoading: savedJobs === undefined }),
    [savedJobs, toggleSavedJob]
  );

  return <SavedJobsContext.Provider value={value}>{children}</SavedJobsContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSavedJobs() {
  const context = useContext(SavedJobsContext);
  if (!context) throw new Error("useSavedJobs must be used inside SavedJobsProvider");
  return context;
}
