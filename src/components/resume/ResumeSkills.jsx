import { useRef, useState } from "react";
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
  const findRef = useRef(null);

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

  async function handleAdd(skill, { currentTarget }) {
    const item = currentTarget.closest("li");
    const next = (item.nextElementSibling ?? item.previousElementSibling)?.querySelector("button");
    setStatus("idle");
    try {
      await addSkill({ skill });
      (next ?? findRef.current)?.focus(); // the button that was pressed is gone
    } catch (error) {
      console.error("Failed to add skill:", error);
      setStatus("not added");
    }
  }

  let message = "Tugma reads your resume for skills it can match with jobs. You choose which ones to add.";
  if (!profile.resume) message = "Upload a resume first, then Tugma can look for skills in it.";
  else if (status === "reading") message = "Reading your resume…";
  else if (status === "not added") message = "That skill wasn't added. Please try again.";
  else if (status === "failed") message = "Your resume couldn't be read just now. Wait a few seconds and try again. Tugma can read a resume ten times a day.";
  else if (found && !found.readable) message = "No text could be read from this PDF. It may be a scan or password-protected. Try one exported from Word or Google Docs.";
  else if (found && found.skills.length === 0) message = "No skills Tugma recognises were found. You can still add your own on the Profile page.";
  else if (found && newSkills.length === 0) message = "Every skill found in your resume is already on your profile.";
  else if (found) message = "Found in your resume and not on your profile yet. Add the ones that are right.";

  return (
    <section className="resume-skills">
      <h2>Skills from your resume</h2>
      <p role={["failed", "not added"].includes(status) ? "alert" : "status"}>{message}</p>

      {newSkills.length > 0 && (
        <ul>
          {newSkills.map((skill) => (
            <li key={skill}>
              <button type="button" aria-label={`Add ${skill} to your profile`} onClick={(event) => handleAdd(skill, event)}>
                <Plus size={14} strokeWidth={2} />
                {skill}
              </button>
            </li>
          ))}
        </ul>
      )}

      {profile.resume && (
        <button ref={findRef} type="button" className="resume-skills__find" aria-disabled={status === "reading"} onClick={handleFind}>
          <FileSearch size={16} strokeWidth={1.8} />
          {found ? "Read it again" : "Find skills in my resume"}
        </button>
      )}
    </section>
  );
}

export default ResumeSkills;
