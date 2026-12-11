import {
  mutation,
  query,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import { LIMITS, checkList, checkRowCap, checkText, checkUrl } from "./lib/limits.js";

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

function checkProject(project) {
  checkText("Project name", project.name, LIMITS.short);
  checkUrl("Project link", project.url);
  checkText("Project summary", project.summary, LIMITS.long);
  checkList("project skills", project.skills);
}

function checkCertificate(certificate) {
  checkText("Certificate name", certificate.name, LIMITS.short);
  checkText("Issuer", certificate.issuer, LIMITS.short);
  checkText("Year", certificate.year, LIMITS.short);
}

function checkLink(link) {
  checkText("Link label", link.label, LIMITS.short);
  checkUrl("Link", link.url);
}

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

      checkProject(args);
      await checkRowCap(ctx, "projects", user._id);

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

      checkCertificate(args);
      await checkRowCap(ctx, "certificates", user._id);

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

      checkLink(args);
      await checkRowCap(ctx, "evidenceLinks", user._id);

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

      for (const [list, check] of [
        [args.projects, checkProject],
        [args.certificates, checkCertificate],
        [args.links, checkLink],
      ]) {
        if (list.length > LIMITS.rowsPerUser) {
          throw new Error(`You can save at most ${LIMITS.rowsPerUser} of these`);
        }
        list.forEach(check);
      }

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