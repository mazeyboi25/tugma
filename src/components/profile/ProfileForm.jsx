import { useRef, useState } from "react";
import { useConvexConnectionState } from "convex/react";

import { LIMITS } from "../../../convex/lib/limits.js";
import { useProfile } from "../../context/ProfileContext";
import { getProfileChanges, toFormValues, validateProfileForm } from "../../utils/profileForm";
import "./ProfileForm.css";

export function Field({ name, label, hint, error, multiline, wide, ...inputProps }) {
  const Input = multiline ? "textarea" : "input";
  const id = `profile-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ");

  return (
    <div className={wide ? "profile-form__field profile-form__field--wide" : "profile-form__field"}>
      <label htmlFor={id}>{label}</label>
      <Input
        id={id}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy || undefined}
        {...inputProps}
      />
      {hint && <p className="profile-form__hint" id={`${id}-hint`}>{hint}</p>}
      {error && <p className="profile-form__error" id={`${id}-error`} role="alert">{error}</p>}
    </div>
  );
}

function ProfileForm({ onCancel, onSaved }) {
  const { profile, updateProfile } = useProfile();
  const { isWebSocketConnected } = useConvexConnectionState();
  const [initial] = useState(() => toFormValues(profile));
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState("");
  const [saving, setSaving] = useState(false);
  const formRef = useRef(null);

  function field(name) {
    return {
      name,
      value: values[name],
      error: errors[name],
      readOnly: saving, // text typed after the save was sent would be lost
      onChange: (event) => setValues((current) => ({ ...current, [name]: event.target.value })),
    };
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const nextErrors = validateProfileForm(values, new Date().getFullYear());
    setErrors(nextErrors);
    setSaveError("");
    const [firstInvalid] = Object.keys(nextErrors);
    if (firstInvalid) {
      formRef.current.elements[firstInvalid].focus();
      return;
    }

    const changes = getProfileChanges(initial, values);
    if (Object.keys(changes).length === 0) {
      onCancel();
      return;
    }

    setSaving(true);
    try {
      await updateProfile(changes);
      onSaved();
    } catch (error) {
      console.error("Failed to save profile:", error);
      setSaveError("Your changes weren't saved. Please try again.");
      setSaving(false);
    }
  }

  return (
    <form className="profile-form" ref={formRef} onSubmit={handleSubmit} noValidate aria-labelledby="profile-form-title">
      <h2 id="profile-form-title">Edit profile</h2>

      <div className="profile-form__grid">
        <Field {...field("headline")} label="Headline" hint="What you do, in one line." maxLength={LIMITS.short} autoFocus />
        <Field {...field("location")} label="Location" hint="City and province or country." maxLength={LIMITS.short} />
        <Field {...field("about")} label="Professional summary" hint="Two or three sentences about your experience and the work you want." maxLength={LIMITS.long} rows={5} multiline wide />
        <Field {...field("educationDegree")} label="Degree or course" maxLength={LIMITS.short} />
        <Field {...field("educationSchool")} label="School" maxLength={LIMITS.short} />
        <Field {...field("educationStartYear")} label="Start year" inputMode="numeric" maxLength={4} />
        <Field {...field("educationEndYear")} label="End year" hint="Leave empty if you're still studying." inputMode="numeric" maxLength={4} />
        <Field {...field("targetRoles")} label="Jobs you want" hint="Job titles, one per line or separated by commas." rows={4} multiline wide />
      </div>

      {saveError && <p className="profile-form__error" role="alert">{saveError}</p>}
      {/* Convex holds a save made offline and sends it on reconnect, so it never fails with an error. */}
      <p className="profile-form__offline" role="status">
        {saving && !isWebSocketConnected ? "You're offline. Keep this page open and your changes will save when you reconnect." : ""}
      </p>

      <div className="profile-form__actions">
        <button type="submit" className="profile-form__save" aria-disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
        <button type="button" className="profile-form__cancel" onClick={onCancel} disabled={saving}>Cancel</button>
      </div>
    </form>
  );
}

export default ProfileForm;
