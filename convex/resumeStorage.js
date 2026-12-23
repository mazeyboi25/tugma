"use node";

import {
  action,
} from "./_generated/server";

import {
  v,
} from "convex/values";

import {
  api,
  internal,
} from "./_generated/api";

import { extractText, getDocumentProxy } from "unpdf";

import { detectSkills } from "./lib/skills.js";

const MAX_RESUME_BYTES = 5 * 1024 * 1024;

import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";

import {
  getSignedUrl,
} from "@aws-sdk/s3-request-presigner";

function getS3() {
  const region =
    process.env.AWS_REGION;

  const bucket =
    process.env.AWS_S3_RESUME_BUCKET;

  const accessKeyId =
    process.env.AWS_ACCESS_KEY_ID;

  const secretAccessKey =
    process.env.AWS_SECRET_ACCESS_KEY;

  if (
    !region ||
    !bucket ||
    !accessKeyId ||
    !secretAccessKey
  ) {
    throw new Error(
      "Missing AWS S3 environment configuration"
    );
  }

  const client =
    new S3Client({
      region,

      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });

  return {
    client,
    bucket,
  };
}

export const createUploadUrl =
  action({
    args: {
      fileName:
        v.string(),

      mimeType:
        v.string(),

      sizeBytes:
        v.number(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const identity =
        await ctx.auth
          .getUserIdentity();

      if (!identity) {
        throw new Error(
          "Not authenticated"
        );
      }

      if (
        args.mimeType !==
        "application/pdf"
      ) {
        throw new Error(
          "Only PDF resumes are allowed"
        );
      }

      if (
        !(args.sizeBytes > 0 &&
          args.sizeBytes <= MAX_RESUME_BYTES)
      ) {
        throw new Error(
          "Resume must be a PDF under 5 MB"
        );
      }

      await ctx.runMutation(
        internal.resumes.claimUploadSlot,
        { clerkId: identity.subject }
      );

      const {
        client,
        bucket,
      } = getS3();

      const safeFileName =
        args.fileName
          .replace(
            /[^a-zA-Z0-9._-]/g,
            "_"
          )
          .slice(-100);

      const storageKey =
        `resumes/${identity.subject}/${Date.now()}-${safeFileName}`;

      const command =
        new PutObjectCommand({
          Bucket: bucket,

          Key:
            storageKey,

          ContentType:
            "application/pdf",

          // Signed, so S3 rejects a body of any other size.
          ContentLength:
            args.sizeBytes,
        });

      const uploadUrl =
        await getSignedUrl(
          client,
          command,
          {
            expiresIn: 300,
          }
        );

      return {
        uploadUrl,
        storageKey,
      };
    },
  });

// A resume is short; this keeps a huge PDF from tying up the action.
const RESUME_PAGES = Array.from({ length: 20 }, (_, i) => i + 1);

// The text of the caller's saved resume, or null when there is none to read
// (scanned pages, a damaged file or a password).
export async function readResumeText(ctx, identity) {
  const resume = await ctx.runQuery(api.resumes.current);

  if (!resume?.storageKey?.startsWith(`resumes/${identity.subject}/`)) {
    throw new Error("Upload a resume first");
  }

  const { client, bucket } = getS3();
  const file = await client.send(
    new GetObjectCommand({ Bucket: bucket, Key: resume.storageKey })
  );

  if (file.ContentLength > MAX_RESUME_BYTES) {
    throw new Error("Resume must be a PDF under 5 MB");
  }

  const bytes = await file.Body.transformToByteArray();

  try {
    const pdf = await getDocumentProxy(bytes);
    const { text } = await extractText(pdf, { mergePages: true, pages: RESUME_PAGES });
    return text.trim() || null;
  } catch (error) {
    console.error("Could not read resume PDF:", error);
    return null;
  }
}

// Skills Tugma recognises in the caller's resume. Nothing is saved: the person picks which to add.
export const findSkills =
  action({
    args: {},

    handler: async (ctx) => {
      const identity = await ctx.auth.getUserIdentity();

      if (!identity) {
        throw new Error("Not authenticated");
      }

      await ctx.runMutation(internal.resumes.claimReadSlot, { clerkId: identity.subject });

      const text = await readResumeText(ctx, identity);
      return { readable: text !== null, skills: text ? detectSkills(text) : [] };
    },
  });

export const createDownloadUrl =
  action({
    args: {
      storageKey: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const identity =
        await ctx.auth
          .getUserIdentity();

      if (!identity) {
        throw new Error(
          "Not authenticated"
        );
      }

      const allowedPrefix =
        `resumes/${identity.subject}/`;

      if (
        !args.storageKey.startsWith(
          allowedPrefix
        )
      ) {
        throw new Error(
          "Not authorized to access this resume"
        );
      }

      const {
        client,
        bucket,
      } = getS3();

      const command =
        new GetObjectCommand({
          Bucket: bucket,
          Key: args.storageKey,

          // Content-Type isn't signed on upload, so force PDF on the way out:
          // an uploaded HTML file can't render as a page on the bucket's domain.
          ResponseContentType:
            "application/pdf",

          ResponseContentDisposition:
            'inline; filename="resume.pdf"',
        });

      const downloadUrl =
        await getSignedUrl(
          client,
          command,
          {
            expiresIn: 300,
          }
        );

      return {
        downloadUrl,
      };
    },
  });

  export const deleteResume =
  action({
    args: {
      storageKey: v.string(),
    },

    handler: async (
      ctx,
      args
    ) => {
      const identity =
        await ctx.auth
          .getUserIdentity();

      if (!identity) {
        throw new Error(
          "Not authenticated"
        );
      }

      const allowedPrefix =
        `resumes/${identity.subject}/`;

      if (
        !args.storageKey.startsWith(
          allowedPrefix
        )
      ) {
        throw new Error(
          "Not authorized to delete this resume"
        );
      }

      const {
        client,
        bucket,
      } = getS3();

      const command =
        new DeleteObjectCommand({
          Bucket: bucket,
          Key: args.storageKey,
        });

      await client.send(
        command
      );

      return {
        deleted: true,
      };
    },
  });