import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import { LIMITS } from "./lib/limits.js";

async function getCurrentUser(ctx) {
  const identity =
    await ctx.auth.getUserIdentity();

  if (!identity) {
    throw new Error(
      "Not authenticated"
    );
  }

  const user =
    await ctx.db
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

  if (!user) {
    throw new Error(
      "User has not been synced yet"
    );
  }

  return user;
}

export const current =
  query({
    args: {},

    handler: async (ctx) => {
      const identity =
        await ctx.auth.getUserIdentity();

      if (!identity) {
        return [];
      }

      const user =
        await ctx.db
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

      if (!user) {
        return [];
      }

      return await ctx.db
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
    },
  });

export const toggle =
  mutation({
    args: {
      jobId: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const existing =
        await ctx.db
          .query("savedJobs")
          .withIndex(
            "by_user_job",
            (q) =>
              q
                .eq(
                  "userId",
                  user._id
                )
                .eq(
                  "jobId",
                  args.jobId
                )
          )
          .unique();

      if (existing) {
        await ctx.db.delete(
          existing._id
        );

        return {
          saved: false,
        };
      }

      // Only real listings can be saved, and only so many per user.
      const jobId = ctx.db.normalizeId("jobs", args.jobId);
      const job = jobId && (await ctx.db.get(jobId));

      if (!job) {
        throw new Error("Unknown job");
      }

      const savedCount = (
        await ctx.db
          .query("savedJobs")
          .withIndex("by_user_id", (q) => q.eq("userId", user._id))
          .take(LIMITS.savedJobs)
      ).length;

      if (savedCount >= LIMITS.savedJobs) {
        throw new Error(`You can save at most ${LIMITS.savedJobs} jobs`);
      }

      await ctx.db.insert(
        "savedJobs",
        {
          userId:
            user._id,

          jobId:
            args.jobId,

          title: job.title,
          company: job.company,
          sourceUrl: job.sourceUrl,

          createdAt:
            Date.now(),
        }
      );

      return {
        saved: true,
      };
    },
  });