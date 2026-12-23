// Pulls real listings open to Philippine applicants from Himalayas, Jobicy and employers' own
// Lever feeds, stores them in `jobs`, and removes listings the sources no longer return.
// Runs on a schedule (convex/crons.js); can also be run by hand: npx convex run jobSync:syncAll

import {
  internalAction,
  internalMutation,
} from "./_generated/server";

import { internal } from "./_generated/api";

import { v } from "convex/values";

import {
  dedupeJobs,
  LEVER_EMPLOYERS,
  normalizeHimalayas,
  normalizeJobicy,
  normalizeLever,
} from "./lib/jobSources.js";

const USER_AGENT = "TugmaJobSync/1.0";

// shortcut: newest ~300 Himalayas + ~150 Jobicy jobs per run; raise the page counts (and add a free Himalayas key) once the board needs more depth.
const HIMALAYAS_PAGES = 15;
const JOBICY_PAGES = 3;

// A job its source stopped returning for this long is treated as closed (sources close jobs before expiry).
const STALE_AFTER_MS = 2 * 24 * 60 * 60 * 1000;

const SOURCE_ORDER = ["himalayas", "jobicy", "lever"];

const SYSTEM_KEYS = new Set(["_id", "_creationTime", "fetchedAt"]);

async function getJson(url) {
  const response = await fetch(url, {
    headers: { "User-Agent": USER_AGENT, Accept: "application/json" },
    signal: AbortSignal.timeout(45_000), // a hung source must not hold up the others
  });
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }
  return await response.json();
}

async function fetchHimalayas() {
  const jobs = [];
  for (let page = 1; page <= HIMALAYAS_PAGES; page++) {
    const data = await getJson(
      `https://himalayas.app/jobs/api/search?country=PH&exclude_worldwide=true&ai_training=hide&sort=recent&page=${page}`
    );
    if (!data.jobs?.length) break; // docs: keep going until a page is empty (short pages are normal)
    jobs.push(...data.jobs.map(normalizeHimalayas));
  }
  return jobs.filter(Boolean);
}

async function fetchJobicy() {
  const jobs = [];
  let cursor = "";
  for (let page = 0; page < JOBICY_PAGES; page++) {
    const data = await getJson(
      `https://jobicy.com/api/jobs?geo=philippines&count=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`
    );
    jobs.push(...(data.jobs ?? []).map(normalizeJobicy));
    if (!data.hasMore || !data.nextCursor) break;
    cursor = data.nextCursor;
  }
  return jobs.filter(Boolean);
}

// One employer at a time, a second apart (Lever's crawl delay). An employer whose feed fails is
// skipped; its jobs stay until they go stale.
async function fetchLever() {
  const jobs = [];
  let answered = 0;
  for (const [site, company] of Object.entries(LEVER_EMPLOYERS)) {
    try {
      const postings = await getJson(`https://api.lever.co/v0/postings/${site}?mode=json`);
      jobs.push(...postings.map((raw) => normalizeLever(raw, company)));
      answered++;
    } catch (error) {
      console.error(`Lever employer ${site} failed:`, error);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (answered === 0) throw new Error("No Lever employer answered");
  return jobs.filter((job) => job && job.expiresAt > Date.now());
}

export const syncAll = internalAction({
  args: {},
  handler: async (ctx) => {
    const fetchedAt = Date.now();

    // One source failing must not wipe another's listings, so each is fetched independently.
    const results = await Promise.allSettled([fetchHimalayas(), fetchJobicy(), fetchLever()]);
    const succeeded = SOURCE_ORDER.filter((_, i) => results[i].status === "fulfilled");
    results.forEach((result, i) => {
      if (result.status === "rejected") console.error(`Job source ${SOURCE_ORDER[i]} failed:`, result.reason);
    });

    const jobs = dedupeJobs(
      results.flatMap((result) => (result.status === "fulfilled" ? result.value : []))
    );

    let removed;
    try {
      for (let i = 0; i < jobs.length; i += 50) {
        await ctx.runMutation(internal.jobSync.upsertJobs, { jobs: jobs.slice(i, i + 50), fetchedAt });
      }
    } finally {
      // Expired jobs always go; "not seen lately" only counts for sources that answered this run.
      removed = await ctx.runMutation(internal.jobSync.removeStale, {
        olderThan: fetchedAt - STALE_AFTER_MS,
        sources: succeeded,
      });
    }

    return { stored: jobs.length, removed, failedSources: SOURCE_ORDER.length - succeeded.length };
  },
});

const sourceValidator = v.union(v.literal("himalayas"), v.literal("jobicy"), v.literal("lever"));

const jobValidator = v.object({
  source: sourceValidator,
  externalId: v.string(),
  title: v.string(),
  company: v.string(),
  companyLogo: v.optional(v.string()),
  location: v.string(),
  setup: v.string(),
  type: v.string(),
  salaryMin: v.optional(v.number()),
  salaryMax: v.optional(v.number()),
  salaryCurrency: v.optional(v.string()),
  salaryPeriod: v.optional(v.string()),
  description: v.string(),
  tags: v.array(v.string()),
  skills: v.array(v.string()),
  applyUrl: v.string(),
  sourceUrl: v.string(),
  postedAt: v.number(),
  expiresAt: v.optional(v.number()),
});

export const upsertJobs = internalMutation({
  args: {
    jobs: v.array(jobValidator),
    fetchedAt: v.number(),
  },
  handler: async (ctx, { jobs, fetchedAt }) => {
    for (const job of jobs) {
      const existing = await ctx.db
        .query("jobs")
        .withIndex("by_source_external", (q) => q.eq("source", job.source).eq("externalId", job.externalId))
        .unique();

      if (existing) {
        // Unchanged listings only get their "last seen" time bumped (avoids rewriting the whole document).
        const unchanged = Object.keys({ ...existing, ...job }).every(
          (key) => SYSTEM_KEYS.has(key) || JSON.stringify(existing[key]) === JSON.stringify(job[key])
        );
        if (unchanged) {
          await ctx.db.patch(existing._id, { fetchedAt });
        } else {
          await ctx.db.replace(existing._id, { ...job, fetchedAt });
        }
      } else {
        await ctx.db.insert("jobs", { ...job, fetchedAt });
      }
    }
  },
});

export const removeStale = internalMutation({
  args: {
    olderThan: v.number(),
    sources: v.array(sourceValidator),
  },
  handler: async (ctx, { olderThan, sources }) => {
    const now = Date.now();
    let removed = 0;

    const stale = await ctx.db
      .query("jobs")
      .withIndex("by_fetched", (q) => q.lt("fetchedAt", olderThan))
      .collect();

    for (const job of stale) {
      if (sources.includes(job.source)) {
        await ctx.db.delete(job._id);
        removed++;
      }
    }

    // gt(0) skips jobs with no expiry date (undefined sorts before numbers).
    const expired = await ctx.db
      .query("jobs")
      .withIndex("by_expires", (q) => q.gt("expiresAt", 0).lt("expiresAt", now))
      .collect();

    for (const job of expired) {
      await ctx.db.delete(job._id);
      removed++;
    }

    return removed;
  },
});
