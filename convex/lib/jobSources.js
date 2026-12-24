// Turns raw Himalayas / Jobicy / Lever API jobs into Tugma's `jobs` table shape.
// Pure functions (no Convex APIs), so tests/jobSources.test.mjs can run them under Node.

import { detectJobSkills } from "./skills.js";

export const SOURCES = {
  himalayas: { label: "Himalayas", homepage: "https://himalayas.app" },
  jobicy: { label: "Jobicy", homepage: "https://jobicy.com" },
  lever: { label: "Lever", homepage: "https://www.lever.co" },
};

// Employers whose own Lever job feeds list Philippine jobs. If one asks to be left out, remove
// its line; its jobs go at the first sync two days later.
export const LEVER_EMPLOYERS = {
  rise: "RISE",
  pleased: "Pleased Inc",
  snappr: "Snappr",
  ninjavan: "Ninja Van",
  lalamove: "Lalamove",
  coins: "Coins.ph",
  getwingapp: "Wing Assistant",
  "emma-sleep": "Emma – The Sleep Company",
};

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };

// Descriptions arrive as HTML. Store plain text so the app never renders third-party HTML.
export function htmlToText(html) {
  return (html ?? "")
    .replace(/\r/g, "")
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
    .replace(/•\s+(?=[^•\s])/g, "• ") // <li><p>text</p></li> would leave the bullet on its own line
    .replace(/\n{3,}/g, "\n\n")
    .replace(/^(• .*)\n\n(?=• )/gm, "$1\n") // lists read as one block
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

// A regional listing that then asks people to live somewhere else in the region.
const ELSEWHERE = "(?:Singapore|Hong Kong|Japan|South Korea|China|Taiwan|Malaysia|Indonesia|Thailand|Vietnam|India|Australia|New Zealand)";
const LIVE_ELSEWHERE = new RegExp(
  String.raw`\b(?:(?:must be|to be|being|home-?)\s?based in|reside in|relocat(?:e|ion) to) ${ELSEWHERE}\b(?![^.\n]*Philippines)`,
  "i"
);

const MAX_DESCRIPTION = 20000;

// The database takes any text, but these become a card's title and its links.
const isWebAddress = (url) => /^https?:\/\//i.test(url);

function finish(job) {
  if (!job.title || !isWebAddress(job.applyUrl) || !isWebAddress(job.sourceUrl)) return null;

  // Cutting an emoji in half leaves text the database refuses.
  const description = job.description.slice(0, MAX_DESCRIPTION).replace(/[\ud800-\udbff]$/, "");
  if (!/Philippines|Worldwide/.test(job.location) && LIVE_ELSEWHERE.test(`${job.title}\n${description}`)) return null;

  return {
    ...job,
    description,
    skills: detectJobSkills(`${job.title}\n${job.tags.join("\n")}`, description),
    // Search doesn't read descriptions, but people do look for these hours.
    tags: /\b(?:night|graveyard)[ -]?shifts?\b/i.test(description) ? [...job.tags, "Night shift"] : job.tags,
  };
}

export function normalizeHimalayas(raw) {
  if (!raw?.guid || !raw.title || !raw.companyName || !raw.applicationLink) return null;
  if (raw.employmentType === "Volunteer") return null; // unpaid programs, not jobs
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
    postedAt: (Number(raw.pubDate) || 0) * 1000,
    expiresAt: Number(raw.expiryDate) * 1000 || undefined,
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

const LEVER_SETUPS = { onsite: "On-site", hybrid: "Hybrid", remote: "Remote" };

// Employers type the job type by hand ("Permanent, Full-time"), so match on words.
const LEVER_TYPES = [
  [/intern/i, "Internship"],
  [/part.?time/i, "Part-time"],
  [/contract|fixed.?term/i, "Contract"],
  [/full.?time|permanent/i, "Full-time"],
];

// Left out on purpose: "semi-month" and "bi-month", which employers also use for monthly pay
// that is paid out twice a month, so the amount can't be trusted.
const LEVER_PERIODS = {
  "per-hour-wage": "hourly",
  "per-week-salary": "weekly",
  "per-month-salary": "monthly",
  "per-year-salary": "yearly",
};

// Lever postings carry no closing date, and employers leave old ones up.
const LEVER_MAX_AGE_MS = 90 * 24 * 60 * 60 * 1000;

export function normalizeLever(raw, company) {
  const place = raw?.categories?.location?.trim();
  if (!raw?.id || !raw.text || !raw.hostedUrl || !raw.applyUrl || typeof raw.createdAt !== "number" || !place) return null;
  if (raw.country !== "PH") return null;

  const { commitment, department, team } = raw.categories;
  const setup = LEVER_SETUPS[raw.workplaceType] ?? "Not specified";
  const location = /philippines/i.test(place) ? place : `${place}, Philippines`;
  const period = LEVER_PERIODS[raw.salaryRange?.interval];
  const sections = (raw.lists ?? []).map(({ text, content }) => `<h3>${text}</h3>${content}`);
  const main = htmlToText([raw.description, ...sections].join("<p>"));
  // Some employers write the duties or benefits in the salary note, others repeat the main text there.
  const salaryNote = htmlToText(raw.salaryDescription);
  const repeated = salaryNote.split("\n").every((line) => main.includes(line));

  return finish({
    source: "lever",
    externalId: raw.id,
    title: raw.text.trim(),
    company,
    location: setup === "Not specified" ? location : `${setup} · ${location}`,
    setup,
    type: LEVER_TYPES.find(([words]) => words.test(commitment))?.[1] ?? normalizeType(commitment),
    ...(period && salaryFields(raw.salaryRange.min, raw.salaryRange.max, raw.salaryRange.currency, period)),
    description: [main, repeated ? "" : salaryNote, htmlToText(raw.additional)].filter(Boolean).join("\n\n"),
    tags: [...new Set([department, team].filter(Boolean))],
    applyUrl: raw.applyUrl,
    sourceUrl: raw.hostedUrl,
    postedAt: raw.createdAt,
    expiresAt: raw.createdAt + LEVER_MAX_AGE_MS,
  });
}

// The same opening often appears on more than one source; keep the first one seen. The same
// title in two cities is two openings, unless the job is remote.
export function dedupeJobs(jobs) {
  const seen = new Set();
  return jobs.filter((job) => {
    const key = `${job.company}|${job.title}|${job.setup === "Remote" ? "" : job.location}`.toLowerCase().replace(/\s+/g, " ");
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}
