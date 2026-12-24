import { useState } from "react";
import { Bookmark } from "lucide-react";

import { useSavedJobs } from "../../context/SavedJobsContext";
import "./SaveButton.css";

function SaveButton({ job }) {
  const { savedJobs, toggleSavedJob } = useSavedJobs();
  const [status, setStatus] = useState("idle");
  const isSaved = savedJobs.some(({ jobId }) => jobId === job.id);
  const isSaving = status === "saving"; // the icon changes at once, but stays faded until it is stored

  async function handleClick() {
    if (status === "saving") return; // a double tap would undo itself
    setStatus("saving");
    try {
      await toggleSavedJob({ jobId: job.id });
      setStatus("idle");
    } catch (error) {
      console.error("Failed to save or remove a job:", error);
      setStatus("failed");
    }
  }

  return (
    <div className="save-button">
      <span role="alert">{status === "failed" && "Not saved. Try again."}</span>
      <button type="button" aria-label={`Save ${job.title}`} aria-pressed={isSaved} aria-busy={isSaving} onClick={handleClick}>
        <Bookmark size={18} strokeWidth={1.8} fill={isSaved !== isSaving ? "currentColor" : "none"} />
      </button>
    </div>
  );
}

export default SaveButton;
