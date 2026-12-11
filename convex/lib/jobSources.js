// Turns raw Himalayas / Jobicy API jobs into Tugma's `jobs` table shape.
// Pure functions (no Convex APIs), so tests/jobSources.test.mjs can run them under Node.

import { detectJobSkills } from "./skills.js";

export const SOURCES = {
  himalayas: { label: "Himalayas", homepage: "https://himalayas.app" },
  jobicy: { label: "Jobicy", homepage: "https://jobicy.com" },
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// Descriptions arrive as HTML. Store plain text so the app never renders third-party HTML.
export function htmlToText(html) {
  return (html ?? "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "\n• ")
    // Opening and closing block tags both break lines; real feeds often omit closing tags.
    .replace(/<\/?(p|div|ul|ol|h[1-6]|tr|blockquote|hr)\b[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (match, code) => {
      if (code[0] === "#") {
        const point = code[1].toLowerCase() === "x" ? parseInt(code.slice(2), 16) : parseInt(code.slice(1), 10);
        return Number.isFinite(point) && point > 0 && point <= 0x10ffff ? String.fromCodePoint(point) : "";
      }
      return ENTITIES[code.toLowerCase()] ?? match;
    })
    .replace(/[ \t\u00a0]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

const TYPE_NAMES = {
  "full time": "Full-time",
  "full-time": "Full-time",
  "part time": "Part-time",
  "part-time": "Part-time",
  contractor: "Contract",
  contract: "Contract",
  intern: "Internship",
  internship: "Internship",
  temporary: "Temporary",
};

function normalizeType(type) {
  return TYPE_NAMES[(type ?? "").toLowerCase()] ?? (type || "Not specified");
}

const PERIODS = { hourly: "hour", weekly: "week", fortnightly: "2 weeks", monthly: "month", annual: "year", yearly: "year" };

function salaryFields(min, max, currency, period) {
  const low = Number(min) || null;
  const high = Number(max) || null;
  if (!low && !high) return {};
  return {
    salaryMin: low ?? high,
    salaryMax: high ?? low,
    salaryCurrency: (currency || "USD").toUpperCase(),
    salaryPeriod: PERIODS[(period || "annual").toLowerCase()] ?? "year",
  };
}

function remoteLocation(countries) {
  const list = countries.map((country) => country.trim()).filter(Boolean);
  if (list.length === 0 || (list.length === 1 && /anywhere|worldwide/i.test(list[0]))) return "Remote · Worldwide";
  if (list.length === 1) return `Remote · ${list[0]}`;
  if (list.includes("Philippines")) return `Remote · Philippines + ${list.length - 1} more`;
  return `Remote · ${list[0]} + ${list.length - 1} more`;
}

const MAX_DESCRIPTION = 20000;

function finish(job) {
  const description = job.description.slice(0, MAX_DESCRIPTION);
  return {
    ...job,
    description,
    skills: detectJobSkills(`${job.title}\n${job.tags.join("\n")}`, description),
  };
}

export function normalizeHimalayas(raw) {
  if (!raw?.guid || !raw.title || !raw.companyName || !raw.applicationLink) return null;
  return finish({
    source: "himalayas",
    externalId: raw.guid,
    title: raw.title.trim(),
    company: raw.companyName.trim(),
    companyLogo: raw.companyLogo || undefined,
    location: remoteLocation(raw.locationRestrictions ?? []),
    setup: "Remote",
    type: normalizeType(raw.employmentType),
    ...salaryFields(raw.minSalary, raw.maxSalary, raw.currency, raw.salaryPeriod),
    description: htmlToText(raw.description || raw.excerpt),
    tags: [...new Set(raw.parentCategories ?? [])].slice(0, 8),
    // Terms: apply button must use applicationLink unchanged; credit links to the job on Himalayas.
    applyUrl: raw.applicationLink,
    sourceUrl: raw.guid,
    postedAt: (raw.pubDate ?? 0) * 1000,
    expiresAt: raw.expiryDate ? raw.expiryDate * 1000 : undefined,
  });
}

export function normalizeJobicy(raw) {
  if (!raw?.id || !raw.jobTitle || !raw.companyName || !raw.url) return null;
  const posted = Date.parse(raw.pubDate);
  const expires = Date.parse(raw.expiryDate);
  return finish({
    source: "jobicy",
    externalId: String(raw.id),
    title: htmlToText(raw.jobTitle),
    company: htmlToText(raw.companyName),
    companyLogo: raw.companyLogo || undefined,
    location: remoteLocation((raw.jobGeo ?? "").split(",")),
    setup: "Remote",
    type: normalizeType(raw.jobType?.[0]),
    ...salaryFields(raw.salaryMin, raw.salaryMax, raw.salaryCurrency, raw.salaryPeriod),
    description: htmlToText(raw.jobDescription || raw.jobExcerpt),
    tags: [...new Set(raw.jobIndustry ?? [])].map(htmlToText).slice(0, 8),
    // Terms: credit Jobicy with a link, and apply buttons go to the original job URL.
    applyUrl: raw.url,
    sourceUrl: raw.url,
    postedAt: Number.isFinite(posted) ? posted : 0,
    expiresAt: Number.isFinite(expires) ? expires : undefined,
  });
}

// The same opening often appears on both sources; keep the first one seen.
export function dedupeJobs(jobs) {
  const seen = new Set();
  return jobs.filter((job) => {
    const key = `${job.company}|${job.title}`.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
