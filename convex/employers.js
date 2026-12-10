import {
  internalMutation,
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

function requireText(value, label, min, max) {
  const text = value.trim();

  if (text.length < min || text.length > max) {
    throw new Error(
      `${label} must be ${min}–${max} characters`
    );
  }

  return text;
}

// The signed-in user's employer account, or null.
export const mine =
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
        .query("employers")
        .withIndex(
          "by_owner_id",
          (q) =>
            q.eq(
              "ownerId",
              user._id
            )
        )
        .unique();
    },
  });

// Starts as "pending": jobs stay hidden until a Tugma admin checks the
// business registration and runs employers:setStatus.
export const register =
  mutation({
    args: {
      name: v.string(),

      registrationType: v.union(
        v.literal("DTI"),
        v.literal("SEC"),
        v.literal("CDA")
      ),

      registrationNumber: v.string(),

      website: v.optional(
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
          .query("employers")
          .withIndex(
            "by_owner_id",
            (q) =>
              q.eq(
                "ownerId",
                user._id
              )
          )
          .unique();

      if (existing) {
        throw new Error(
          "This account already has an employer profile"
        );
      }

      const website =
        args.website?.trim();

      if (
        website &&
        !/^https:\/\/[^\s]+\.[^\s]+$/.test(website)
      ) {
        throw new Error(
          "Website must be a full https:// address"
        );
      }

      const now =
        Date.now();

      return await ctx.db.insert(
        "employers",
        {
          ownerId:
            user._id,

          name:
            requireText(args.name, "Company name", 2, 120),

          registrationType:
            args.registrationType,

          registrationNumber:
            requireText(args.registrationNumber, "Registration number", 3, 40),

          website:
            website || undefined,

          status:
            "pending",

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

// Admin only: internal, so it can't be called from the browser.
// Run from the Convex dashboard or: npx convex run employers:setStatus '{...}'
export const setStatus =
  internalMutation({
    args: {
      employerId: v.id("employers"),

      status: v.union(
        v.literal("verified"),
        v.literal("rejected")
      ),
    },

    handler: async (
      ctx,
      args
    ) => {
      await ctx.db.patch(
        args.employerId,
        {
          status:
            args.status,

          updatedAt:
            Date.now(),
        }
      );
    },
  });
