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

    if (
      file.type !==
      "application/pdf"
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
      setError("Your resume wasn't uploaded. Wait half a minute and try again.");
    } finally {
      setUploading(false);
    }
  }

  async function handleViewResume() {
    setError("");

    const downloadUrl =
      await getResumeDownloadUrl();

    if (!downloadUrl) {
      setError(
        "No resume is available."
      );

      return;
    }

    window.open(
      downloadUrl,
      "_blank",
      "noopener,noreferrer"
    );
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