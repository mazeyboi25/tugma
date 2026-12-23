import { useState } from "react";
import { useAction } from "convex/react";
import { FileSearch, Plus } from "lucide-react";

import { api } from "../../../convex/_generated/api";
import { useProfile } from "../../context/ProfileContext";
import "./ResumeSkills.css";

function ResumeSkills() {
  const { profile, addSkill } = useProfile();
  const findSkills = useAction(api.resumeStorage.findSkills);
  const [found, setFound] = useState(null);
  const [status, setStatus] = useState("idle");

  const saved = new Set(profile.skills.map((skill) => skill.toLowerCase()));
  const newSkills = found?.skills.filter((skill) => !saved.has(skill.toLowerCase())) ?? [];

  async function handleFind() {
    if (status === "reading") return;
    setStatus("reading");
    try {
      setFound(await findSkills());
      setStatus("idle");
    } catch (error) {
      console.error("Failed to read resume:", error);
      setStatus("failed");
    }
  }

  let message = "Tugma reads your resume for skills it can match with jobs. You choose which ones to add.";
  if (!profile.resume) message = "Upload a resume first, then Tugma can look for skills in it.";
  else if (status === "reading") message = "Reading your resume…";
  else if (status === "failed") message = "Your resume couldn't be read just now. Wait a few seconds and try again.";
  else if (found && !found.readable) message = "No text could be read from this PDF. It may be a scan or password-protected. Try one exported from Word or Google Docs.";
  else if (found && found.skills.length === 0) message = "No skills Tugma recognises were found. You can still add your own on the Profile page.";
  else if (found && newSkills.length === 0) message = "Every skill found in your resume is already on your profile.";
  else if (found) message = "Found in your resume and not on your profile yet. Add the ones that are right.";

  return (
    <section className="resume-skills">
      <h2>Skills from your resume</h2>
      <p role={status === "failed" ? "alert" : "status"}>{message}</p>

      {newSkills.length > 0 && (
        <ul>
          {newSkills.map((skill) => (
            <li key={skill}>
              <button type="button" aria-label={`Add ${skill} to your profile`} onClick={() => addSkill(skill)}>
                <Plus size={14} strokeWidth={2} />
                {skill}
              </button>
            </li>
          ))}
        </ul>
      )}

      {profile.resume && (
        <button type="button" className="resume-skills__find" aria-disabled={status === "reading"} onClick={handleFind}>
          <FileSearch size={16} strokeWidth={1.8} />
          {found ? "Read it again" : "Find skills in my resume"}
        </button>
      )}
    </section>
  );
}

export default ResumeSkills;
