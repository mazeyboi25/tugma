import { Plus, X } from "lucide-react";
import { useRef, useState } from "react";

import { splitList } from "../../../convex/lib/limits.js";
import { recognisedSkills } from "../../../convex/lib/matching.js";
import { useProfile } from "../../context/ProfileContext";
import { listError } from "../../utils/profileForm";
import "./SkillsEditor.css";

function SkillsEditor() {
  const [typed, setTyped] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const listRef = useRef(null);
  const { profile, addSkill, removeSkill } = useProfile();
  const notCompared = profile.skills.filter((skill) => recognisedSkills([skill]).size === 0);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const problem = listError(splitList(typed, profile.skills), "skill") ?? "";
    setError(problem);
    if (problem) return;

    setSaving(true);
    try {
      await addSkill({ skill: typed });
      setTyped("");
    } catch (failure) {
      console.error("Failed to add skill:", failure);
      setError("That wasn't saved. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function handleRemove(skill) {
    setError("");
    try {
      await removeSkill({ skill });
      listRef.current?.focus({ preventScroll: true }); // the button is gone; the text box would open a phone's keyboard
    } catch (failure) {
      console.error("Failed to remove skill:", failure);
      setError(`${skill} wasn't removed. Please try again.`);
    }
  }

  return (
    <div className="skills-editor">
      <div className="skills-editor__list" ref={listRef} tabIndex={-1}>
        {profile.skills.map((skill) => (
          <div key={skill} className="skills-editor__skill">
            <span>{skill}</span>
            <button type="button" onClick={() => handleRemove(skill)} aria-label={`Remove ${skill}`}>
              <X size={12} strokeWidth={1.8} />
            </button>
          </div>
        ))}
      </div>

      <form className="skills-editor__form" onSubmit={handleSubmit}>
        <input
          type="text"
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          placeholder="Excel, data entry"
          aria-label="Add skills, separated by commas"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? "skills-editor-error" : undefined}
          readOnly={saving}
        />
        <button type="submit" disabled={!typed.trim()}><Plus size={14} strokeWidth={1.8} />Add skill</button>
      </form>

      {error && <p className="skills-editor__error" id="skills-editor-error" role="alert">{error}</p>}
      {notCompared.length > 0 && (
        <p className="skills-editor__note">
          Tugma can't compare these with job listings yet, so they don't change your matches: {notCompared.join(", ")}.
        </p>
      )}
    </div>
  );
}
export default SkillsEditor;
