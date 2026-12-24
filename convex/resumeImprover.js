"use node";

import Anthropic from "@anthropic-ai/sdk";

import { action } from "./_generated/server";
import { api, internal } from "./_generated/api";
import { MAX_RESUME_CHARS, askForImprovements } from "./lib/improver.js";
import { readResumeText } from "./resumeStorage.js";

// Saves suggestions on the caller's resume (read them with improver.status) and returns how it
// went: "done", "ended", "wait", "unreadable", "too-long", "no-answer" or "unavailable".
export const improve = action({
  args: {},

  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    if (!process.env.ANTHROPIC_API_KEY) return "unavailable";

    const clerkId = identity.subject;
    const claim = await ctx.runMutation(internal.improver.claimRun, { clerkId });
    if (claim !== "ok") return claim;

    const refund = () => ctx.runMutation(internal.improver.refundRun, { clerkId });

    let resume;
    let text;
    try {
      resume = await ctx.runQuery(api.resumes.current);
      text = await readResumeText(ctx, identity);
    } catch (error) {
      await refund();
      throw error;
    }

    if (!text || text.length > MAX_RESUME_CHARS) {
      await refund();
      return text ? "too-long" : "unreadable";
    }

    let result;
    try {
      // Convex stops an action after 10 minutes, so give up well before that.
      const client = new Anthropic({ timeout: 3 * 60 * 1000, maxRetries: 1 });
      result = await askForImprovements(client, text);
    } catch (error) {
      if (!(error instanceof Anthropic.APIError)) throw error;
      console.error("Resume improver request failed:", error.status, error.name);
      // Claude may have done the work, and billed it, by the time a request times out.
      if (error instanceof Anthropic.APIConnectionTimeoutError) return "no-answer";
      await refund();
      return "unavailable";
    }

    if (!result) return "no-answer";

    await ctx.runMutation(internal.improver.saveResult, {
      resumeId: resume._id,
      storageKey: resume.storageKey,
      ...result,
    });
    return "done";
  },
});
