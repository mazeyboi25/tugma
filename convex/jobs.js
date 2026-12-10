import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import {
  getProfileSkills,
  toJobView,
} from "./lib/jobView";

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

async function getVerifiedEmployer(ctx, userId) {
  const employer =
    await ctx.db
      .query("employers")
      .withIndex(
        "by_owner_id",
        (q) =>
          q.eq(
            "ownerId",
            userId
          )
      )
      .unique();

  if (!employer || employer.status !== "verified") {
    throw new Error(
      "Only verified employers can manage job listings"
    );
  }

  return employer;
}

function requireText(value, label, min, max) {
  const text = value.trim();

  if (text.length < min || text.length > max) {
    throw new Error(
      `${label} must be ${min}–${max} characters`
    );
  }

  return text;
}

// Open jobs from verified employers, scored against the caller's profile skills.
export const listOpen =
  query({
    args: {},

    handler: async (ctx) => {
      const identity =
        await ctx.auth.getUserIdentity();

      const user =
        identity &&
        (await ctx.db
          .query("users")
          .withIndex(
            "by_clerk_id",
            (q) =>
              q.eq(
                "clerkId",
                identity.subject
              )
          )
          .unique());

      const profileSkills =
        user
          ? await getProfileSkills(ctx, user._id)
          : [];

      // shortcut: loads every open job; paginate or search-index once listings reach the thousands.
      const openJobs =
        await ctx.db
          .query("jobs")
          .withIndex(
            "by_status",
            (q) =>
              q.eq(
                "status",
                "open"
              )
          )
          .collect();

      const employers =
        new Map();

      const views = [];

      for (const job of openJobs) {
        if (!employers.has(job.employerId)) {
          employers.set(
            job.employerId,
            await ctx.db.get(job.employerId)
          );
        }

        const employer =
          employers.get(job.employerId);

        if (employer?.status === "verified") {
          views.push(
            toJobView(job, employer, profileSkills)
          );
        }
      }

      return views.sort(
        (a, b) =>
          b.match - a.match ||
          b.postedAt - a.postedAt
      );
    },
  });

export const create =
  mutation({
    args: {
      title: v.string(),

      description: v.string(),

      location: v.string(),

      setup: v.union(
        v.literal("Remote"),
        v.literal("Hybrid"),
        v.literal("On-site")
      ),

      type: v.union(
        v.literal("Full-time"),
        v.literal("Part-time"),
        v.literal("Contract"),
        v.literal("Internship")
      ),

      salaryMin: v.number(),

      salaryMax: v.number(),

      skills: v.array(
        v.string()
      ),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const employer =
        await getVerifiedEmployer(ctx, user._id);

      if (
        !Number.isInteger(args.salaryMin) ||
        !Number.isInteger(args.salaryMax) ||
        args.salaryMin <= 0 ||
        args.salaryMax < args.salaryMin
      ) {
        throw new Error(
          "Salary range must be whole pesos, with maximum ≥ minimum"
        );
      }

      const skills = [
        ...new Set(
          args.skills
            .map((skill) => skill.trim())
            .filter(Boolean)
        ),
      ];

      if (
        skills.length < 1 ||
        skills.length > 15 ||
        skills.some((skill) => skill.length > 40)
      ) {
        throw new Error(
          "List 1–15 skills, each up to 40 characters"
        );
      }

      const now =
        Date.now();

      return await ctx.db.insert(
        "jobs",
        {
          employerId:
            employer._id,

          title:
            requireText(args.title, "Job title", 3, 120),

          description:
            requireText(args.description, "Description", 30, 5000),

          location:
            requireText(args.location, "Location", 2, 80),

          setup:
            args.setup,

          type:
            args.type,

          salaryMin:
            args.salaryMin,

          salaryMax:
            args.salaryMax,

          skills,

          status:
            "open",

          postedAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

export const close =
  mutation({
    args: {
      jobId: v.id("jobs"),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const employer =
        await getVerifiedEmployer(ctx, user._id);

      const job =
        await ctx.db.get(args.jobId);

      if (!job || job.employerId !== employer._id) {
        throw new Error(
          "Not authorized to close this job"
        );
      }

      await ctx.db.patch(
        job._id,
        {
          status:
            "closed",

          updatedAt:
            Date.now(),
        }
      );
    },
  });
