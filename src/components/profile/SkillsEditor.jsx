import { Plus, X } from "lucide-react";
import { useState } from "react";
import { useProfile } from "../../context/ProfileContext";
import "./SkillsEditor.css";

function SkillsEditor() {
  const [newSkill, setNewSkill] = useState("");
  const { profile, addSkill, removeSkill } = useProfile();

  function handleSubmit(event) {
    event.preventDefault();
    addSkill(newSkill);
    setNewSkill("");
  }

  return (
    <div className="skills-editor">
      <div className="skills-editor__list">
        {profile.skills.map((skill) => (
          <div key={skill} className="skills-editor__skill">
            <span>{skill}</span>
            <button type="button" onClick={() => removeSkill(skill)} aria-label={`Remove ${skill}`}>
              <X size={12} strokeWidth={1.8} />
            </button>
          </div>
        ))}
      </div>

      <form className="skills-editor__form" onSubmit={handleSubmit}>
        <input type="text" value={newSkill} onChange={(event) => setNewSkill(event.target.value)} placeholder="Add another skill" />
        <button type="submit" disabled={!newSkill.trim()}><Plus size={14} strokeWidth={1.8} />Add skill</button>
      </form>
    </div>
  );
}
export default SkillsEditor;
