import {
  v,
} from "convex/values";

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
const JOBS_CONSIDERED = 700;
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

      // Newest first, so if a job is stored from two sources the fresher copy wins.
      return dedupeJobs(
        jobs.filter((job) => isLive(job, now))
      )
        .map((job) => toJobView(job, profileSkills))
        .sort(
          (a, b) =>
            b.match - a.match ||
            b.postedAt - a.postedAt
        )
        // On-site and hybrid jobs are few, so all of them go out; the Work setup filter needs them.
        .filter((job, index) => index < JOBS_RETURNED || job.setup !== "Remote");
    },
  });

// The public job list. No sign-in check or clock here, so Convex can serve every visitor the
// same cached copy; the page hides expired jobs using expiresAt.
export const listPublic =
  query({
    args: {},

    handler: async (ctx) => {
      const jobs =
        await ctx.db
          .query("jobs")
          .withIndex("by_posted")
          .order("desc")
          .take(JOBS_CONSIDERED);

      return dedupeJobs(jobs).map((job) => {
        const view = toJobView(job, []);

        // Descriptions are most of the data and only the job page shows them.
        return {
          id: view.id,
          sourceLabel: view.sourceLabel,
          sourceUrl: view.sourceUrl,
          title: view.title,
          company: view.company,
          companyInitials: view.companyInitials,
          companyLogo: view.companyLogo,
          location: view.location,
          type: view.type,
          salary: view.salary,
          hasSalary: view.hasSalary,
          tags: view.tags,
          skills: view.skills,
          postedAt: view.postedAt,
          expiresAt: job.expiresAt,
        };
      });
    },
  });

// One job by the id in its address, or null when the id is wrong or the listing is gone.
export const get =
  query({
    args: {
      id: v.string(),
    },

    handler: async (ctx, args) => {
      const jobId =
        ctx.db.normalizeId("jobs", args.id);

      const job =
        jobId && (await ctx.db.get(jobId));

      if (!job || !isLive(job, Date.now())) {
        return null;
      }

      const user =
        await getCurrentUserOrNull(ctx);

      return toJobView(
        job,
        user
          ? await getProfileSkills(ctx, user._id)
          : []
      );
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
