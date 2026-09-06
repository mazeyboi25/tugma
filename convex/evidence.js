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
        return {
          projects: [],
          certificates: [],
          links: [],
        };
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
        return {
          projects: [],
          certificates: [],
          links: [],
        };
      }

      const projects =
        await ctx.db
          .query("projects")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const certificates =
        await ctx.db
          .query("certificates")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const links =
        await ctx.db
          .query("evidenceLinks")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      return {
        projects,
        certificates,
        links,
      };
    },
  });

export const addProject =
  mutation({
    args: {
      name: v.string(),
      url: v.string(),
      summary: v.string(),
      skills: v.array(
        v.string()
      ),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const now =
        Date.now();

      return await ctx.db.insert(
        "projects",
        {
          userId:
            user._id,

          ...args,

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

export const addCertificate =
  mutation({
    args: {
      name: v.string(),
      issuer: v.string(),
      year: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const now =
        Date.now();

      return await ctx.db.insert(
        "certificates",
        {
          userId:
            user._id,

          ...args,

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

export const addLink =
  mutation({
    args: {
      label: v.string(),
      url: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const now =
        Date.now();

      return await ctx.db.insert(
        "evidenceLinks",
        {
          userId:
            user._id,

          ...args,

          createdAt:
            now,

          updatedAt:
            now,
        }
      );
    },
  });

  export const initializeCurrentEvidence =
  mutation({
    args: {
      projects: v.array(
        v.object({
          name: v.string(),
          url: v.string(),
          summary: v.string(),
          skills: v.array(
            v.string()
          ),
        })
      ),

      certificates: v.array(
        v.object({
          name: v.string(),
          issuer: v.string(),
          year: v.string(),
        })
      ),

      links: v.array(
        v.object({
          label: v.string(),
          url: v.string(),
        })
      ),
    },

    handler: async (
      ctx,
      args
    ) => {
      const user =
        await getCurrentUser(ctx);

      const existingProjects =
        await ctx.db
          .query("projects")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const existingCertificates =
        await ctx.db
          .query("certificates")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const existingLinks =
        await ctx.db
          .query("evidenceLinks")
          .withIndex(
            "by_user_id",
            (q) =>
              q.eq(
                "userId",
                user._id
              )
          )
          .collect();

      const now = Date.now();

      if (
        existingProjects.length === 0
      ) {
        for (
          const project
          of args.projects
        ) {
          await ctx.db.insert(
            "projects",
            {
              userId:
                user._id,

              ...project,

              createdAt:
                now,

              updatedAt:
                now,
            }
          );
        }
      }

      if (
        existingCertificates.length ===
        0
      ) {
        for (
          const certificate
          of args.certificates
        ) {
          await ctx.db.insert(
            "certificates",
            {
              userId:
                user._id,

              ...certificate,

              createdAt:
                now,

              updatedAt:
                now,
            }
          );
        }
      }

      if (
        existingLinks.length === 0
      ) {
        for (
          const link
          of args.links
        ) {
          await ctx.db.insert(
            "evidenceLinks",
            {
              userId:
                user._id,

              ...link,

              createdAt:
                now,

              updatedAt:
                now,
            }
          );
        }
      }
    },
  });