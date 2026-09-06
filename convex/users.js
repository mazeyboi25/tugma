import {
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
        await ctx.db.patch(
          existing._id,
          {
            name:
              identity.name ??
              existing.name,

            email:
              identity.email ??
              existing.email,

            imageUrl:
              identity.pictureUrl ??
              existing.imageUrl,
          }
        );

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