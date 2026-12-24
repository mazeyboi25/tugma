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

import {
  APPLICATION_STAGES,
  isCalendarDate,
  manilaDate,
} from "./lib/applications.js";

import { LIMITS, checkRowCap, checkText } from "./lib/limits.js";

const MAX_TIMELINE = 100;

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
        return [];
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
        return [];
      }

      return await ctx.db
        .query("applications")
        .withIndex(
          "by_user_id",
          (q) =>
            q.eq(
              "userId",
              user._id
            )
        )
        .order("desc")
        .collect();
    },
  });

export const submit =
  mutation({
    args: {
      jobId: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      // Job details and match come from the database, never from the browser.
      const jobId =
        ctx.db.normalizeId("jobs", args.jobId);

      const job =
        jobId && (await ctx.db.get(jobId));

      // The application itself happens on the source site; this records it in the tracker.
      if (
        !job ||
        (job.expiresAt && job.expiresAt < Date.now())
      ) {
        throw new Error(
          "This job is no longer accepting applications"
        );
      }

      const jobView =
        toJobView(
          job,
          await getProfileSkills(ctx, user._id)
        );

      const existing =
        await ctx.db
          .query("applications")
          .withIndex(
            "by_user_job",
            (q) =>
              q
                .eq(
                  "userId",
                  user._id
                )
                .eq(
                  "jobId",
                  args.jobId
                )
          )
          .collect();

      const activeApplication =
        existing.find(
          (application) =>
            application.status !==
            "Withdrawn"
        );

      if (activeApplication) {
        return activeApplication._id;
      }

      // Withdraw/re-apply cycles each add a row; cap them per job.
      if (existing.length >= 5) {
        throw new Error("You've withdrawn from this job too many times to apply again");
      }

      await checkRowCap(ctx, "applications", user._id, LIMITS.applications);

      const now =
        Date.now();

      const appliedAt =
        manilaDate(now);

      return await ctx.db.insert(
        "applications",
        {
          userId:
            user._id,

          jobId:
            args.jobId,

          title:
            jobView.title,

          company:
            jobView.company,

          location:
            jobView.location,

          setup:
            jobView.setup,

          salary:
            jobView.salary,

          match:
            jobView.match,

          applyUrl:
            job.applyUrl,

          resume:
            `Applied on ${jobView.sourceLabel}`,

          status:
            "Applied",

          appliedAt,

          timeline: [
            {
              id: `sent-${now}`,

              label:
                `Applied on ${jobView.sourceLabel}`,

              date:
                appliedAt,
            },
          ],

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

// The candidate's own record of how an application is going. Only named fields change.
export const update =
  mutation({
    args: {
      applicationId: v.id("applications"),
      status: v.optional(v.union(...APPLICATION_STAGES.map((stage) => v.literal(stage)))),
      notes: v.optional(v.string()),
      followUpOn: v.optional(v.string()), // "" clears it
    },

    handler: async (ctx, { applicationId, status, notes, followUpOn }) => {
      const user = await getCurrentUser(ctx);
      const application = await ctx.db.get(applicationId);

      if (!application || application.userId !== user._id) {
        throw new Error("Application not found");
      }

      const now = Date.now();
      const changes = { updatedAt: now };

      if (notes !== undefined) {
        checkText("notes", notes, LIMITS.long);
        changes.notes = notes;
      }

      if (followUpOn !== undefined) {
        if (followUpOn && !isCalendarDate(followUpOn)) throw new Error("Follow-up date is not valid");
        changes.followUpOn = followUpOn || undefined; // patch removes it
      }

      if (status !== undefined && status !== application.status) {
        if (application.status === "Withdrawn") throw new Error("This application was withdrawn");
        changes.status = status;
        changes.timeline = [
          ...application.timeline,
          { id: `stage-${now}`, label: `Moved to ${status}`, date: manilaDate(now) },
        ].slice(-MAX_TIMELINE);
      }

      await ctx.db.patch(applicationId, changes);
    },
  });

export const withdraw =
  mutation({
    args: {
      applicationId:
        v.id(
          "applications"
        ),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const application =
        await ctx.db.get(
          args.applicationId
        );

      if (!application) {
        throw new Error(
          "Application not found"
        );
      }

      if (
        application.userId !==
        user._id
      ) {
        throw new Error(
          "Not authorized"
        );
      }

      if (
        application.status ===
        "Withdrawn"
      ) {
        return;
      }

      const now =
        Date.now();

      const date =
        manilaDate(now);

      await ctx.db.patch(
        application._id,
        {
          status:
            "Withdrawn",

          timeline: [
            ...application.timeline,

            {
              id:
                `withdrawn-${now}`,

              label:
                "Application withdrawn",

              date,
            },
          ],

          updatedAt:
            now,
        }
      );
    },
  });