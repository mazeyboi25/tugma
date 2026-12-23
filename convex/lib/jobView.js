// Shared by jobs.js and applications.js: turns a stored job into what the UI shows,
// with the match score computed from the candidate's real profile skills.

import { detectSkills } from "./skills.js";
import { SOURCES } from "./jobSources.js";

export async function getProfileSkills(ctx, userId) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .unique();

  return profile?.skills ?? [];
}

const CURRENCY_SYMBOLS = { PHP: "₱", USD: "$", EUR: "€", GBP: "£", AUD: "A$", CAD: "C$", SGD: "S$" };
const PERIOD_SUFFIX = { hour: "/hr", week: "/wk", "2 weeks": "/2 wks", month: "/mo", year: "/yr" };

// Sources sometimes label monthly peso pay as yearly, or dollars as pesos. Pay below these
// amounts can't be right, so it counts as not listed instead of showing a wrong figure.
const LOWEST_PESO_PAY = { month: 5_000, year: 200_000 };

function hasSalary(job) {
  if (!job.salaryMin && !job.salaryMax) return false;
  return job.salaryCurrency !== "PHP" || !(job.salaryMax < LOWEST_PESO_PAY[job.salaryPeriod]);
}

export function formatSalary(job) {
  if (!hasSalary(job)) return "Salary not listed";

  const symbol = CURRENCY_SYMBOLS[job.salaryCurrency] ?? `${job.salaryCurrency} `;
  const amount = (value) =>
    value >= 1000
      ? `${symbol}${Number((value / 1000).toFixed(value % 1000 === 0 ? 0 : 1))}K`
      : `${symbol}${value}`;
  const range = job.salaryMin === job.salaryMax
    ? amount(job.salaryMin)
    : `${amount(job.salaryMin)} – ${amount(job.salaryMax)}`;

  return `${range}${PERIOD_SUFFIX[job.salaryPeriod] ?? ""}`;
}

function initialsOf(name) {
  return name
    .split(/\s+/)
    .filter((word) => /[\p{L}\d]/u.test(word))
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("");
}

// Score = share of the skills this listing asks for (detected at sync time) that the
// candidate has. Profile skills are mapped onto the same vocabulary, so "MS Excel"
// counts as Excel; skills Tugma can't recognise don't inflate the score.
export function toJobView(job, profileSkills) {
  const candidate = new Set(
    detectSkills(profileSkills.join("\n")).map((skill) => skill.toLowerCase())
  );
  const matchedSkills = job.skills.filter((skill) => candidate.has(skill.toLowerCase()));
  const missingSkills = job.skills.filter((skill) => !candidate.has(skill.toLowerCase()));
  const skills = job.skills;

  return {
    id: job._id,
    source: job.source,
    sourceLabel: SOURCES[job.source].label,
    sourceUrl: job.sourceUrl,
    applyUrl: job.applyUrl,
    title: job.title,
    description: job.description,
    company: job.company,
    companyInitials: initialsOf(job.company),
    companyLogo: job.companyLogo,
    location: job.location,
    setup: job.setup,
    type: job.type,
    salary: formatSalary(job),
    hasSalary: hasSalary(job),
    tags: job.tags,
    skills,
    matchedSkills,
    missingSkills,
    match: skills.length ? Math.round((matchedSkills.length / skills.length) * 100) : 0,
    postedAt: job.postedAt,
  };
}
