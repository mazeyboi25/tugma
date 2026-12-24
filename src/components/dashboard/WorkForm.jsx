import { useRef, useState } from "react";

import { splitList } from "../../../convex/lib/limits.js";
import { useProfile } from "../../context/ProfileContext";
import { listError } from "../../utils/profileForm";
import LoadingText from "../layout/LoadingText";
import { Field } from "../profile/ProfileForm";

// Shown until the person names a job they want, because that is what sorts their jobs best.
function WorkForm({ onSaved }) {
  const { profile, addSkill, updateProfile } = useProfile();
  const [askSkills] = useState(profile.skills.length === 0);
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const { titles, skills } = formRef.current.elements;
    const targetRoles = splitList(titles.value);
    const nextErrors = {
      titles: targetRoles.length ? listError(targetRoles, "job title") : "Enter a job you want, such as Bookkeeper.",
      skills: skills && listError(splitList(skills.value, profile.skills), "skill"),
    };
    setErrors(nextErrors);
    if (nextErrors.titles || nextErrors.skills) {
      (nextErrors.titles ? titles : skills).focus();
      return;
    }

    setSaving(true);
    try {
      // The job titles go last: saving them is what closes this form.
      if (skills?.value.trim()) await addSkill({ skill: skills.value });
      await updateProfile({ targetRoles });
      onSaved();
    } catch (error) {
      console.error("Failed to save work details:", error);
      setErrors({ save: "This wasn't saved. Please try again." });
      setSaving(false);
    }
  }

  return (
    <form className="profile-form" ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="work-form-title">
      <h2 id="work-form-title">What work are you looking for?</h2>

      <div className="profile-form__grid">
        <Field
          name="titles"
          label="Job titles you want"
          hint="Separate them with commas."
          placeholder="Virtual assistant, bookkeeper"
          error={errors.titles}
          readOnly={saving}
          wide={!askSkills}
        />
        {askSkills && (
          <Field
            name="skills"
            label="Skills you have"
            hint="Software, tasks and languages work best."
            placeholder="Excel, data entry, customer service"
            error={errors.skills}
            readOnly={saving}
          />
        )}
      </div>

      {errors.save && <p className="profile-form__error" role="alert">{errors.save}</p>}
      <div className="profile-form__actions">
        <button type="submit" className="profile-form__save" aria-disabled={saving}>Show my jobs</button>
        <p className="profile-form__hint" role="status">{saving && <LoadingText>Saving…</LoadingText>}</p>
      </div>
    </form>
  );
}

export default WorkForm;
