import { LIMITS } from "../../convex/lib/limits.js";

const YEAR = /^\d{4}$/;
const MIN_YEAR = 1950;

export function formatEducationYears({ startYear, endYear }) {
  // Older profiles store "Present" instead of leaving the end year empty.
  const end = YEAR.test(endYear) ? endYear : "";
  return startYear ? `${startYear} to ${end || "present"}` : end;
}

export function toFormValues(profile) {
  const { education, preferences } = profile;
  return {
    headline: profile.headline,
    location: profile.location,
    about: profile.about,
    educationDegree: education.degree,
    educationSchool: education.school,
    educationStartYear: education.startYear ? String(education.startYear) : "",
    educationEndYear: YEAR.test(education.endYear) ? education.endYear : "",
    targetRoles: preferences.roles.join("\n"),
  };
}

function parseRoles(text) {
  const seen = new Set();
  return text
    .split("\n")
    .map((role) => role.trim())
    .filter((role) => {
      const key = role.toLowerCase();
      if (!role || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
}

export function validateProfileForm(values, currentYear) {
  const errors = {};
  const start = values.educationStartYear.trim();
  const end = values.educationEndYear.trim();
  const maxEnd = currentYear + 10; // expected graduation

  if (start && !(YEAR.test(start) && start >= MIN_YEAR && start <= currentYear)) {
    errors.educationStartYear = `Enter a year from ${MIN_YEAR} to ${currentYear}.`;
  }
  if (end && !(YEAR.test(end) && end >= MIN_YEAR && end <= maxEnd)) {
    errors.educationEndYear = `Enter a year from ${MIN_YEAR} to ${maxEnd}.`;
  } else if (end && start && !errors.educationStartYear && end < start) {
    errors.educationEndYear = "End year can't be before the start year.";
  }

  const roles = parseRoles(values.targetRoles);
  if (roles.length > LIMITS.listItems) {
    errors.targetRoles = `Keep it to ${LIMITS.listItems} roles or fewer.`;
  } else if (roles.some((role) => role.length > LIMITS.listItem)) {
    errors.targetRoles = `Keep each role to ${LIMITS.listItem} characters or fewer, one per line.`;
  }
  return errors;
}

// Mutation args for only the fields the user edited, so saving can't overwrite the rest.
export function getProfileChanges(initial, values) {
  const changes = {};
  for (const [field, value] of Object.entries(values)) {
    if (value.trim() === initial[field].trim()) continue;
    if (field === "targetRoles") changes[field] = parseRoles(value);
    else if (field === "educationStartYear") changes[field] = value.trim() ? Number(value) : null;
    else changes[field] = value.trim();
  }
  return changes;
}
