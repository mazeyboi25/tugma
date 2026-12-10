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

      resume: v.string(),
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

      const employer =
        job && (await ctx.db.get(job.employerId));

      if (
        !job ||
        job.status !== "open" ||
        employer?.status !== "verified"
      ) {
        throw new Error(
          "This job is no longer accepting applications"
        );
      }

      const jobView =
        toJobView(
          job,
          employer,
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

      const now =
        Date.now();

      const appliedAt =
        new Intl.DateTimeFormat(
          "en-PH",
          {
            month: "short",
            day: "numeric",
            year: "numeric",
          }
        ).format(
          new Date(now)
        );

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

          resume:
            args.resume,

          status:
            "Applied",

          appliedAt,

          timeline: [
            {
              id: `sent-${now}`,

              label:
                "Application sent",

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
        new Intl.DateTimeFormat(
          "en-PH",
          {
            month: "short",
            day: "numeric",
          }
        ).format(
          new Date(now)
        );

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