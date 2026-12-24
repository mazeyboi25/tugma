// Shared by jobs.js and applications.js: turns a stored job into what the UI shows,
// with the match score computed from the candidate's real profile skills.

import { SOURCES } from "./jobSources.js";
import { matchJob, recognisedSkills } from "./matching.js";

export async function getProfileSkills(ctx, userId) {
  const profile = await ctx.db
    .query("profiles")
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .unique();

  return profile?.skills ?? [];
}

export function findDescription(ctx, jobId) {
  return ctx.db
    .query("jobDescriptions")
    .withIndex("by_job", (q) => q.eq("jobId", jobId))
    .unique();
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

// The most a peso listing offers a month, to compare with the lowest pay someone accepts.
function pesosPerMonth(job) {
  if (job.salaryCurrency !== "PHP" || !hasSalary(job)) return undefined;
  if (job.salaryPeriod === "month") return job.salaryMax;
  return job.salaryPeriod === "year" ? job.salaryMax / 12 : undefined; // other periods: hours unknown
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
    .flatMap((word) => word.match(/[\p{L}\d]/u) ?? [])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function toJobView(job, profileSkills) {
  return {
    id: job._id,
    source: job.source,
    sourceLabel: SOURCES[job.source].label,
    sourceUrl: job.sourceUrl,
    applyUrl: job.applyUrl,
    title: job.title,
    company: job.company,
    companyInitials: initialsOf(job.company),
    companyLogo: job.companyLogo,
    location: job.location,
    setup: job.setup,
    type: job.type,
    salary: formatSalary(job),
    hasSalary: hasSalary(job),
    monthlyPesos: pesosPerMonth(job),
    tags: job.tags,
    skills: job.skills,
    ...matchJob(job.skills, recognisedSkills(profileSkills)),
    postedAt: job.postedAt,
  };
}
