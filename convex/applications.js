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

      title: v.string(),

      company: v.string(),

      location: v.string(),

      setup: v.string(),

      salary: v.string(),

      match: v.number(),

      resume: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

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
            args.title,

          company:
            args.company,

          location:
            args.location,

          setup:
            args.setup,

          salary:
            args.salary,

          match:
            args.match,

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