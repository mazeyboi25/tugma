import {
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import { manilaDate } from "./lib/applications.js";
import { LIMITS, checkText } from "./lib/limits.js";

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

      storageKey: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      checkText("File name", args.fileName, LIMITS.short);
      checkText("File type", args.mimeType, LIMITS.short);

      const files = await ctx.db
        .query("resumeFiles")
        .withIndex("by_user_id", (q) => q.eq("userId", user._id))
        .collect();
      // Made-up addresses would each be kept below, without limit.
      if (!files.some((file) => file.storageKey === args.storageKey)) {
        throw new Error("Upload the file first");
      }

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
        // Keep the old file's address until the account goes, in case the browser never deletes it.
        const { storageKey } = existing;
        if (storageKey && !files.some((file) => file.storageKey === storageKey)) {
          await ctx.db.insert("resumeFiles", { userId: user._id, storageKey });
        }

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

            // Suggestions belong to the file they were written for.
            improvement:
              undefined,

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

// Lets one user through at most once per `cooldownMs`, so a script can't run up storage or compute.
async function claimSlot(ctx, clerkId, field, cooldownMs) {
  const user = await ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .unique();

  if (!user) {
    throw new Error("User has not been synced yet");
  }

  const now = Date.now();
  if (user[field] && now - user[field] < cooldownMs) {
    throw new Error("Please wait a few seconds before trying again");
  }

  await ctx.db.patch(user._id, { [field]: now });
  return user;
}

// Counts one more use today, in Philippine time, up to `most`.
async function claimDaily(ctx, user, field, most, refusal) {
  const day = manilaDate(Date.now());
  const count = user[field]?.day === day ? user[field].count : 0;
  if (count === most) throw new Error(refusal);
  await ctx.db.patch(user._id, { [field]: { day, count: count + 1 } });
}

const UPLOADS_PER_DAY = 10;

// Called by resumeStorage.createUploadUrl before signing.
export const claimUploadSlot = internalMutation({
  args: { clerkId: v.string(), storageKey: v.string() },

  handler: async (ctx, { clerkId, storageKey }) => {
    const user = await claimSlot(ctx, clerkId, "lastResumeUploadAt", 30 * 1000);
    await claimDaily(ctx, user, "resumeUploads", UPLOADS_PER_DAY, `You can upload at most ${UPLOADS_PER_DAY} files a day`);
    await ctx.db.insert("resumeFiles", { userId: user._id, storageKey });
  },
});

// Called by resumeStorage.createDownloadUrl before signing.
export const claimOpenSlot = internalMutation({
  args: { clerkId: v.string() },
  handler: async (ctx, { clerkId }) => void (await claimSlot(ctx, clerkId, "lastResumeOpenAt", 5 * 1000)),
});

// A PDF made to repeat itself keeps the reader busy for minutes, and all reads share one free allowance.
const READS_PER_DAY = 10;

// Called by resumeStorage.readResumeText before downloading and parsing the PDF.
export const claimReadSlot = internalMutation({
  args: { clerkId: v.string() },

  handler: async (ctx, { clerkId }) => {
    const user = await claimSlot(ctx, clerkId, "lastResumeReadAt", 10 * 1000);
    await claimDaily(ctx, user, "resumeReads", READS_PER_DAY, `Tugma can read a resume at most ${READS_PER_DAY} times a day`);
  },
});

// Where every resume file of theirs may still be stored.
export const storageKeys = internalQuery({
  args: { clerkId: v.string() },

  handler: async (ctx, { clerkId }) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
      .unique();
    if (!user) return [];

    // `resumes` covers files uploaded before `resumeFiles` existed.
    const rows = await Promise.all(
      ["resumeFiles", "resumes"].map((table) =>
        ctx.db.query(table).withIndex("by_user_id", (q) => q.eq("userId", user._id)).collect())
    );
    const keys = new Set(rows.flat().map(({ storageKey }) => storageKey));

    // The browser sends the key saved in `resumes`, so it could name someone else's file.
    return [...keys].filter((key) => key?.startsWith(`resumes/${clerkId}/`));
  },
});
