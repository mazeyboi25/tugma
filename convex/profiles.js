import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import { LIMITS, checkList, checkText, checkYear } from "./lib/limits.js";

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

// Profile edits patch only the fields they name, so placeholder text shown in the UI
// is never written back and two quick edits can't overwrite each other.
async function getOrCreateProfile(ctx, user) {
  const existing = await ctx.db
    .query("profiles")
    .withIndex("by_user_id", (q) => q.eq("userId", user._id))
    .unique();
  if (existing) return existing;

  const now = Date.now();
  const id = await ctx.db.insert("profiles", {
    userId: user._id,
    skills: [],
    targetRoles: [],
    createdAt: now,
    updatedAt: now,
  });
  return await ctx.db.get(id);
}

const SHORT_FIELDS = [
  "headline", "location", "workSetup", "preferredLocation",
  "educationDegree", "educationSchool", "educationEndYear",
];

export const updateCurrentProfile =
  mutation({
    args: {
      headline: v.optional(v.string()),
      location: v.optional(v.string()),
      about: v.optional(v.string()),
      targetRoles: v.optional(v.array(v.string())),
      workSetup: v.optional(v.string()),
      minimumSalary: v.optional(v.number()),
      preferredLocation: v.optional(v.string()),
      educationDegree: v.optional(v.string()),
      educationSchool: v.optional(v.string()),
      educationStartYear: v.optional(v.union(v.number(), v.null())), // null clears it
      educationEndYear: v.optional(v.string()),
    },

    handler: async (ctx, args) => {
      const user = await getCurrentUser(ctx);

      for (const field of SHORT_FIELDS) {
        if (args[field] !== undefined) checkText(field, args[field], LIMITS.short);
      }
      if (args.about !== undefined) checkText("about", args.about, LIMITS.long);
      if (args.targetRoles !== undefined) checkList("target roles", args.targetRoles);

      const changes = { ...args };
      if (args.educationStartYear === null) changes.educationStartYear = undefined; // patch removes it
      else if (args.educationStartYear !== undefined) checkYear("start year", args.educationStartYear);
      if (args.educationEndYear) checkYear("end year", Number(args.educationEndYear));

      const profile = await getOrCreateProfile(ctx, user);
      await ctx.db.patch(profile._id, { ...changes, updatedAt: Date.now() });
      return profile._id;
    },
  });

export const addSkill =
  mutation({
    args: { skill: v.string() },

    handler: async (ctx, { skill }) => {
      const user = await getCurrentUser(ctx);
      const cleaned = skill.trim();
      if (!cleaned) return;
      checkText("skill", cleaned, LIMITS.listItem);

      const profile = await getOrCreateProfile(ctx, user);
      if (profile.skills.some((item) => item.toLowerCase() === cleaned.toLowerCase())) return;

      const skills = [...profile.skills, cleaned];
      checkList("skills", skills);
      await ctx.db.patch(profile._id, { skills, updatedAt: Date.now() });
    },
  });

export const removeSkill =
  mutation({
    args: { skill: v.string() },

    handler: async (ctx, { skill }) => {
      const user = await getCurrentUser(ctx);
      const profile = await getOrCreateProfile(ctx, user);
      await ctx.db.patch(profile._id, {
        skills: profile.skills.filter((item) => item !== skill),
        updatedAt: Date.now(),
      });
    },
  });
