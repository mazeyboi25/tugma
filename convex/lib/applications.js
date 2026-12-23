// Stages the candidate sets by hand. "Withdrawn" is separate: only the withdraw mutation sets it.
export const APPLICATION_STAGES = ["Applied", "Interview", "Offer", "Not selected"];

// Applicants are in the Philippines but the server runs in UTC, which is a day behind until 8am there.
export function manilaDate(timestamp) {
  return new Intl.DateTimeFormat("en-PH", {
    month: "short", day: "numeric", year: "numeric", timeZone: "Asia/Manila",
  }).format(timestamp);
}

// True for a real "YYYY-MM-DD" day (2026-02-30 is not one).
export function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
