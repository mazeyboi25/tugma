// Today in the user's own time zone, as "YYYY-MM-DD" (what <input type="date"> uses).
export function todayISO() {
  return new Date().toLocaleDateString("en-CA");
}

// What to save from the panel: only fields edited there, so newer changes from another device stay.
export function applicationChanges(application, edits) {
  const fields = application.status === "Withdrawn" ? ["notes"] : ["status", "followUpOn", "notes"];
  return Object.fromEntries(
    fields.filter((name) => name in edits && edits[name] !== (application[name] ?? "")).map((name) => [name, edits[name]])
  );
}

// Follow-ups only matter while the application is still open.
export function isFollowUpDue({ status, followUpOn }, today) {
  return Boolean(followUpOn) && followUpOn <= today && status !== "Withdrawn" && status !== "Not selected";
}

export function followUpLabel(application, today) {
  const { status, followUpOn } = application;
  if (!followUpOn || status === "Withdrawn" || status === "Not selected") return "";
  if (followUpOn === today) return "Follow up today";
  const day = new Date(`${followUpOn}T00:00:00Z`).toLocaleDateString("en-PH", { month: "short", day: "numeric", timeZone: "UTC" });
  return isFollowUpDue(application, today) ? `Follow-up was due ${day}` : `Follow up ${day}`;
}
