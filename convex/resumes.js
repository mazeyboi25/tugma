import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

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
        .query("resumes")
        .withIndex(
          "by_user_id",
          (q) =>
            q.eq(
              "userId",
              user._id
            )
        )
        .order("desc")
        .first();
    },
  });

export const saveMetadata =
  mutation({
    args: {
      fileName: v.string(),

      sizeBytes: v.number(),

      mimeType: v.string(),

      storageKey:
        v.optional(
          v.string()
        ),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const existing =
        await ctx.db
          .query("resumes")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .order("desc")
          .first();

      const now =
        Date.now();

      if (existing) {
        await ctx.db.patch(
          existing._id,
          {
            fileName:
              args.fileName,

            sizeBytes:
              args.sizeBytes,

            mimeType:
              args.mimeType,

            storageKey:
              args.storageKey,

            updatedAt:
              now,
          }
        );

        return existing._id;
      }

      return await ctx.db.insert(
        "resumes",
        {
          userId:
            user._id,

          fileName:
            args.fileName,

          sizeBytes:
            args.sizeBytes,

          mimeType:
            args.mimeType,

          storageKey:
            args.storageKey,

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });