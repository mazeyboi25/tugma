import { useState } from "react";

import { APPLICATION_STAGES } from "../../../convex/lib/applications.js";
import { LIMITS } from "../../../convex/lib/limits.js";
import { useApplications } from "../../context/ApplicationsContext";

const valuesOf = ({ status, followUpOn = "", notes = "" }) => ({ status, followUpOn, notes });

function ApplicationForm({ application, onDirtyChange }) {
  const { updateApplication } = useApplications();
  const saved = valuesOf(application);
  const [values, setValues] = useState(saved);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const withdrawn = application.status === "Withdrawn";

  const changesIn = (next) =>
    Object.fromEntries(Object.entries(next).filter(([name, value]) => value !== saved[name]));

  function handleChange(event) {
    const next = { ...values, [event.target.name]: event.target.value };
    setValues(next);
    setMessage(null);
    onDirtyChange(Object.keys(changesIn(next)).length > 0);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (saving) return;

    const changes = changesIn(values);
    if (Object.keys(changes).length === 0) {
      setMessage({ text: "Nothing to save." });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      await updateApplication({ applicationId: application.id, ...changes });
      onDirtyChange(false);
      setMessage({ text: "Saved." });
    } catch (error) {
      console.error("Failed to update application:", error);
      setMessage({ text: "Your changes weren't saved. Please try again.", failed: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form className="application-form" onSubmit={handleSubmit}>
      {!withdrawn && (
        <div className="application-form__row">
          <label>
            Stage
            <select name="status" value={values.status} onChange={handleChange} disabled={saving}>
              {APPLICATION_STAGES.map((stage) => <option key={stage}>{stage}</option>)}
            </select>
          </label>

          <label>
            Follow up on
            <input type="date" name="followUpOn" value={values.followUpOn} onChange={handleChange} readOnly={saving} />
          </label>
        </div>
      )}

      <label>
        Notes
        <textarea name="notes" rows={4} maxLength={LIMITS.long} value={values.notes} onChange={handleChange} readOnly={saving} />
      </label>

      <div className="application-form__footer">
        <button type="submit" aria-disabled={saving}>{saving ? "Saving…" : "Save changes"}</button>
        <p role={message?.failed ? "alert" : "status"} className={message?.failed ? "application-form__error" : undefined}>
          {message?.text}
        </p>
      </div>
    </form>
  );
}

export default ApplicationForm;
