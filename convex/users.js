import {
  v,
} from "convex/values";

import {
  internalMutation,
  mutation,
  query,
} from "./_generated/server";

export const ensureCurrentUser =
  mutation({
    args: {},

    handler: async (ctx) => {
      const identity =
        await ctx.auth.getUserIdentity();

      if (!identity) {
        throw new Error(
          "Not authenticated"
        );
      }

      const existing =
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

      if (existing) {
        const latest = {
          name:
            identity.name ??
            existing.name,

          email:
            identity.email ??
            existing.email,

          imageUrl:
            identity.pictureUrl ??
            existing.imageUrl,
        };

        // Saving an unchanged row would re-run every query this person has open.
        if (Object.keys(latest).some((key) => latest[key] !== existing[key])) {
          await ctx.db.patch(existing._id, latest);
        }

        return existing._id;
      }

      return await ctx.db.insert(
        "users",
        {
          clerkId:
            identity.subject,

          name:
            identity.name ??
            undefined,

          email:
            identity.email ??
            undefined,

          imageUrl:
            identity.pictureUrl ??
            undefined,

          createdAt:
            Date.now(),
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
    },
  });

// Every table with a person's own data. tests/backendAccounts.test.mjs fails if one is missing.
const PERSONAL_TABLES = [
  "profiles", "applications", "savedJobs", "projects", "certificates", "evidenceLinks", "resumeFiles", "resumes",
];

// Called by resumeStorage.deleteAccountData once the resume files are gone.
export const deleteData =
  internalMutation({
    args: { clerkId: v.string() },

    handler: async (ctx, { clerkId }) => {
      const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
        .unique();
      if (!user) return;

      for (const table of PERSONAL_TABLES) {
        const rows = await ctx.db
          .query(table)
          .withIndex("by_user_id", (q) => q.eq("userId", user._id))
          .collect();
        for (const row of rows) await ctx.db.delete(row._id);
      }

      await ctx.db.delete(user._id);
    },
  });
