import { v } from "convex/values";

import { internalMutation, query } from "./_generated/server";
import { RUN_COOLDOWN_MS, trialStatus } from "./lib/improver.js";

const findUser = (ctx, clerkId) =>
  ctx.db
    .query("users")
    .withIndex("by_clerk_id", (q) => q.eq("clerkId", clerkId))
    .unique();

// Null hides the improver: signed out, or no AI key has been set up on this backend.
export const status = query({
  args: {},

  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity || !process.env.ANTHROPIC_API_KEY) return null;

    const user = await findUser(ctx, identity.subject);
    if (!user) return null;

    const resume = await ctx.db
      .query("resumes")
      .withIndex("by_user_id", (q) => q.eq("userId", user._id))
      .order("desc")
      .first();

    return {
      ...trialStatus(user.improver, Date.now()),
      improvement: resume?.improvement ?? null,
    };
  },
});

// Counts the run before any money is spent, so parallel calls can't get past the limit.
export const claimRun = internalMutation({
  args: { clerkId: v.string() },

  handler: async (ctx, { clerkId }) => {
    const user = await findUser(ctx, clerkId);
    if (!user) throw new Error("User has not been synced yet");

    const now = Date.now();
    const { improver } = user;
    if (trialStatus(improver, now).runsLeft === 0) return "ended";
    if (improver && now - improver.lastRunAt < RUN_COOLDOWN_MS) return "wait";

    const runs = improver?.runs ?? 0;
    await ctx.db.patch(user._id, {
      improver: { runs: runs + 1, startedAt: runs > 0 ? improver.startedAt : now, lastRunAt: now },
    });
    return "ok";
  },
});

// Gives the run back when it failed before Claude did any work. The cooldown stays.
export const refundRun = internalMutation({
  args: { clerkId: v.string() },

  handler: async (ctx, { clerkId }) => {
    const user = await findUser(ctx, clerkId);
    if (!user?.improver) return;
    await ctx.db.patch(user._id, {
      improver: { ...user.improver, runs: Math.max(0, user.improver.runs - 1) },
    });
  },
});

export const saveResult = internalMutation({
  args: {
    resumeId: v.id("resumes"),
    storageKey: v.string(),
    suggestions: v.array(
      v.object({ original: v.string(), improved: v.string(), reason: v.string() })
    ),
    questions: v.array(v.string()),
  },

  handler: async (ctx, { resumeId, storageKey, suggestions, questions }) => {
    const resume = await ctx.db.get(resumeId);
    // A different resume was uploaded while Claude was working.
    if (resume?.storageKey !== storageKey) return;
    await ctx.db.patch(resumeId, { improvement: { suggestions, questions } });
  },
});
