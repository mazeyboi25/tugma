import {
  query,
} from "./_generated/server";

import {
  getProfileSkills,
  toJobView,
} from "./lib/jobView";

import {
  dedupeJobs,
} from "./lib/jobSources.js";

// Hide listings past their expiry even before the next sync deletes them (source terms).
function isLive(job, now) {
  return !job.expiresAt || job.expiresAt > now;
}

// shortcut: scores the newest stored jobs in one query; move to a search index or precomputed matches once the cache holds thousands.
const JOBS_CONSIDERED = 500;
const JOBS_RETURNED = 120;

async function getCurrentUserOrNull(ctx) {
  const identity =
    await ctx.auth.getUserIdentity();

  if (!identity) {
    return null;
  }

  return await ctx.db
    .query("users")
    .withIndex(
      "by_clerk_id",
      (q) =>
        q.eq(
          "clerkId",
          identity.subject
        )
    )
    .unique();
}

// Current listings from the job sources, best match first for the signed-in candidate.
export const listOpen =
  query({
    args: {},

    handler: async (ctx) => {
      const user =
        await getCurrentUserOrNull(ctx);

      const profileSkills =
        user
          ? await getProfileSkills(ctx, user._id)
          : [];

      const jobs =
        await ctx.db
          .query("jobs")
          .withIndex("by_posted")
          .order("desc")
          .take(JOBS_CONSIDERED);

      const now =
        Date.now();

      // Newest first, so if a job is stored from both sources the fresher copy wins.
      return dedupeJobs(
        jobs.filter((job) => isLive(job, now))
      )
        .map((job) => toJobView(job, profileSkills))
        .sort(
          (a, b) =>
            b.match - a.match ||
            b.postedAt - a.postedAt
        )
        .slice(0, JOBS_RETURNED);
    },
  });

// The caller's bookmarked jobs that are still listed (removed listings drop out).
export const listSaved =
  query({
    args: {},

    handler: async (ctx) => {
      const user =
        await getCurrentUserOrNull(ctx);

      if (!user) {
        return [];
      }

      const profileSkills =
        await getProfileSkills(ctx, user._id);

      const saved =
        await ctx.db
          .query("savedJobs")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const views = [];

      for (const row of saved) {
        const jobId =
          ctx.db.normalizeId("jobs", row.jobId);

        const job =
          jobId && (await ctx.db.get(jobId));

        if (job && isLive(job, Date.now())) {
          views.push(
            toJobView(job, profileSkills)
          );
        }
      }

      return views;
    },
  });
