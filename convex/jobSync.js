// Pulls real listings open to Philippine applicants from Himalayas, Jobicy and employers' own
// Lever feeds, stores them in `jobs`, and removes listings the sources no longer return.
// Runs on a schedule (convex/crons.js); can also be run by hand: npx convex run jobSync:syncAll

import {
  internalAction,
  internalMutation,
} from "./_generated/server";

import { internal } from "./_generated/api";

import { v } from "convex/values";

import { findDescription } from "./lib/jobView";

import {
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
// Not for Himalayas: it lists thousands and we read the newest few hundred, so most jobs we stop seeing are still open.
const STALE_AFTER_MS = 2 * 24 * 60 * 60 * 1000;

// Even when a source itself fails every day, nobody has confirmed its jobs are still open for this long.
const UNCONFIRMED_AFTER_MS = 7 * 24 * 60 * 60 * 1000;

// Every batch saved makes each open page reload the job list, so there are few, large ones.
const BATCH_SIZE = 250;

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

// One listing in an unexpected shape must not cost us the rest.
function convert(rawJobs, normalize) {
  return rawJobs.flatMap((raw) => {
    try {
      return normalize(raw) ?? [];
    } catch (error) {
      console.error("Skipped a listing that couldn't be read:", error);
      return [];
    }
  });
}

async function fetchHimalayas() {
  const jobs = [];
  for (let page = 1; page <= HIMALAYAS_PAGES; page++) {
    const data = await getJson(
      `https://himalayas.app/jobs/api/search?country=PH&exclude_worldwide=true&ai_training=hide&sort=recent&page=${page}`
    );
    if (!data.jobs?.length) break; // docs: keep going until a page is empty (short pages are normal)
    jobs.push(...convert(data.jobs, normalizeHimalayas));
  }
  return jobs;
}

async function fetchJobicy() {
  const jobs = [];
  let cursor = "";
  for (let page = 0; page < JOBICY_PAGES; page++) {
    const data = await getJson(
      `https://jobicy.com/api/jobs?geo=philippines&count=50${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`
    );
    jobs.push(...convert(data.jobs ?? [], normalizeJobicy));
    if (!data.hasMore || !data.nextCursor) break;
    cursor = data.nextCursor;
  }
  return jobs;
}

// One employer at a time, a second apart (Lever's crawl delay). An employer whose feed fails is
// skipped; its jobs stay until they go stale.
async function fetchLever() {
  const jobs = [];
  let answered = 0;
  for (const [site, company] of Object.entries(LEVER_EMPLOYERS)) {
    try {
      const postings = await getJson(`https://api.lever.co/v0/postings/${site}?mode=json`);
      jobs.push(...convert(postings, (raw) => normalizeLever(raw, company)));
      answered++;
    } catch (error) {
      console.error(`Lever employer ${site} failed:`, error);
    }
    await new Promise((resolve) => setTimeout(resolve, 1000));
  }
  if (answered === 0) throw new Error("No Lever employer answered");
  return jobs.filter((job) => job.expiresAt > Date.now());
}

// Returns the listings it could save. A refused batch is halved until the listing at fault is alone.
async function save(ctx, jobs, fetchedAt) {
  try {
    await ctx.runMutation(internal.jobSync.upsertJobs, { jobs, fetchedAt });
    return jobs;
  } catch (error) {
    if (jobs.length === 1) {
      console.error(`Skipped ${jobs[0].source} listing ${jobs[0].externalId}:`, error);
      return [];
    }
    const half = Math.ceil(jobs.length / 2);
    return [...await save(ctx, jobs.slice(0, half), fetchedAt), ...await save(ctx, jobs.slice(half), fetchedAt)];
  }
}

export const syncAll = internalAction({
  args: {},
  handler: async (ctx) => {
    const fetchedAt = Date.now();

    // One source failing must not wipe another's listings, so each is fetched independently.
    const results = await Promise.allSettled([fetchHimalayas(), fetchJobicy(), fetchLever()]);
    results.forEach((result, i) => {
      if (result.status === "rejected") console.error(`Job source ${SOURCE_ORDER[i]} failed:`, result.reason);
    });

    // A reposted job is stored next to the first one, which people may have saved. The lists show it once.
    const jobs = results.flatMap((result) => (result.status === "fulfilled" ? result.value : []));

    const saved = [];
    for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
      saved.push(...await save(ctx, jobs.slice(i, i + BATCH_SIZE), fetchedAt));
    }

    // "Not seen lately" only means closed when the source gave us listings this time. One that
    // suddenly has none has more likely changed its feed than closed every job.
    const answered = SOURCE_ORDER.filter((source) => saved.some((job) => job.source === source));
    const removed = await ctx.runMutation(internal.jobSync.removeStale, {
      olderThan: fetchedAt - STALE_AFTER_MS,
      sources: answered.filter((source) => source !== "himalayas"),
    });

    const failedSources = SOURCE_ORDER.filter((source) => !answered.includes(source));
    if (failedSources.length > 0) console.error("No listings today from:", failedSources.join(", "));
    return { stored: saved.length, skipped: jobs.length - saved.length, removed, failedSources };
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
    for (const { description, ...job } of jobs) {
      const existing = await ctx.db
        .query("jobs")
        .withIndex("by_source_external", (q) => q.eq("source", job.source).eq("externalId", job.externalId))
        .unique();

      let jobId = existing?._id;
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
        jobId = await ctx.db.insert("jobs", { ...job, fetchedAt });
      }

      const stored = await findDescription(ctx, jobId);
      if (!stored) await ctx.db.insert("jobDescriptions", { jobId, text: description });
      else if (stored.text !== description) await ctx.db.patch(stored._id, { text: description });
    }
  },
});

async function deleteJob(ctx, jobId) {
  const stored = await findDescription(ctx, jobId);
  if (stored) await ctx.db.delete(stored._id);
  await ctx.db.delete(jobId);
}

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
      if (sources.includes(job.source) || job.fetchedAt < now - UNCONFIRMED_AFTER_MS) {
        await deleteJob(ctx, job._id);
        removed++;
      }
    }

    // gt(0) skips jobs with no expiry date (undefined sorts before numbers).
    const expired = await ctx.db
      .query("jobs")
      .withIndex("by_expires", (q) => q.gt("expiresAt", 0).lt("expiresAt", now))
      .collect();

    for (const job of expired) {
      await deleteJob(ctx, job._id);
      removed++;
    }

    return removed;
  },
});
