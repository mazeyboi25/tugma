import { FileUp } from "lucide-react";
import { useRef, useState } from "react";
import { useProfile } from "../../context/ProfileContext";
import "./ResumeUploader.css";

function ResumeUploader() {
  const inputRef = useRef(null);
  const [error, setError] = useState("");
  const { replaceResume } = useProfile();

  function handleFile(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.type !== "application/pdf") {
      setError("Please choose a PDF file.");
      event.target.value = "";
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Resume must be smaller than 5 MB.");
      event.target.value = "";
      return;
    }
    setError("");
    replaceResume(file);
    event.target.value = "";
  }

  return (
    <div className="resume-uploader">
      <input ref={inputRef} type="file" accept=".pdf,application/pdf" onChange={handleFile} hidden />
      <button type="button" onClick={() => inputRef.current?.click()}><FileUp size={15} strokeWidth={1.8}/>Replace resume</button>
      <span>PDF · Maximum 5 MB</span>
      {error && <p>{error}</p>}
    </div>
  );
}
export default ResumeUploader;
