import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import { LIMITS, checkList, checkText } from "./lib/limits.js";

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

export const ensureCurrentProfile =
  mutation({
    args: {},

    handler: async (ctx) => {
      const user =
        await getCurrentUser(ctx);

      const existing =
        await ctx.db
          .query("profiles")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .unique();

      if (existing) {
        return existing._id;
      }

      const now = Date.now();

      return await ctx.db.insert(
        "profiles",
        {
          userId: user._id,

          skills: [],

          targetRoles: [],

          createdAt: now,

          updatedAt: now,
        }
      );
    },
  });

export const current =
  query({
    args: {},

    handler: async (ctx) => {
      const identity =
        await ctx.auth.getUserIdentity();

      if (!identity) {
        return null;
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
        return null;
      }

      return await ctx.db
        .query("profiles")
        .withIndex(
          "by_user_id",
          (q) =>
            q.eq(
              "userId",
              user._id
            )
        )
        .unique();
    },
  });

export const saveCurrentProfile =
  mutation({
    args: {
      headline: v.string(),
      location: v.string(),
      about: v.string(),

      skills: v.array(
        v.string()
      ),

      targetRoles: v.array(
        v.string()
      ),

      workSetup: v.string(),

      minimumSalary:
        v.number(),

      preferredLocation:
        v.string(),

      educationDegree:
        v.string(),

      educationSchool:
        v.string(),

      educationStartYear:
        v.number(),

      educationEndYear:
        v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      for (const field of [
        "headline", "location", "workSetup", "preferredLocation",
        "educationDegree", "educationSchool", "educationEndYear",
      ]) {
        checkText(field, args[field], LIMITS.short);
      }
      checkText("about", args.about, LIMITS.long);
      checkList("skills", args.skills);
      checkList("target roles", args.targetRoles);

      const profile =
        await ctx.db
          .query("profiles")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .unique();

      if (!profile) {
        throw new Error(
          "Profile has not been created yet"
        );
      }

      await ctx.db.patch(
        profile._id,
        {
          headline:
            args.headline,

          location:
            args.location,

          about:
            args.about,

          skills:
            args.skills,

          targetRoles:
            args.targetRoles,

          workSetup:
            args.workSetup,

          minimumSalary:
            args.minimumSalary,

          preferredLocation:
            args.preferredLocation,

          educationDegree:
            args.educationDegree,

          educationSchool:
            args.educationSchool,

          educationStartYear:
            args.educationStartYear,

          educationEndYear:
            args.educationEndYear,

          updatedAt:
            Date.now(),
        }
      );

      return profile._id;
    },
  });