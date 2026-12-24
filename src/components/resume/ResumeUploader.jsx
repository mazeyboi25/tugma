import {
  Eye,
  FileUp,
} from "lucide-react";

import {
  useRef,
  useState,
} from "react";

import {
  useProfile,
} from "../../context/ProfileContext";

import "./ResumeUploader.css";

function ResumeUploader() {
  const inputRef =
    useRef(null);

  const [
    error,
    setError,
  ] = useState("");

  const [
    uploading,
    setUploading,
  ] = useState(false);

  const {
    profile,
    replaceResume,
    getResumeDownloadUrl,
  } = useProfile();

  async function handleFile(event) {
    const file =
      event.target.files?.[0];

    if (!file) {
      return;
    }

    // Some phones don't say what kind of file it is.
    if (
      file.type !== "application/pdf" &&
      !/\.pdf$/i.test(file.name)
    ) {
      setError(
        "Please choose a PDF file."
      );

      event.target.value = "";

      return;
    }

    if (
      file.size >
      5 * 1024 * 1024
    ) {
      setError(
        "Resume must be smaller than 5 MB."
      );

      event.target.value = "";

      return;
    }

    setError("");

    event.target.value = "";
    setUploading(true);

    try {
      await replaceResume(file);
    } catch {
      setError("Your resume wasn't uploaded. Wait half a minute and try again. You can upload ten times a day.");
    } finally {
      setUploading(false);
    }
  }

  async function handleViewResume() {
    setError("");

    // Opened during the tap: phones block a tab that opens after waiting for the link.
    const tab =
      window.open("", "_blank");

    if (tab) {
      tab.opener = null;
    }

    try {
      (tab ?? window).location.assign(
        await getResumeDownloadUrl()
      );
    } catch (error) {
      console.error(
        "Failed to open resume:",
        error
      );

      tab?.close();

      setError(
        "Your resume couldn't be opened just now. Please try again."
      );
    }
  }

  return (
    <div className="resume-uploader">
      <input
        ref={inputRef}
        type="file"
        accept=".pdf,application/pdf"
        onChange={handleFile}
        hidden
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() =>
          inputRef.current?.click()
        }
      >
        <FileUp
          size={15}
          strokeWidth={1.8}
        />

        {uploading ? "Uploading…" : profile.resume ? "Replace resume" : "Upload resume"}
      </button>

      {profile.resume && <button
        type="button"
        onClick={
          handleViewResume
        }
      >
        <Eye
          size={15}
          strokeWidth={1.8}
        />

        View resume
      </button>}

      <span>
        PDF · Maximum 5 MB
      </span>

      {error && (
        <p role="alert">{error}</p>
      )}
    </div>
  );
}

export default ResumeUploader;