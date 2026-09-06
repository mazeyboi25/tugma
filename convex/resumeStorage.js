"use node";

import {
  action,
} from "./_generated/server";

import {
  v,
} from "convex/values";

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

      const {
        client,
        bucket,
      } = getS3();

      const safeFileName =
        args.fileName.replace(
          /[^a-zA-Z0-9._-]/g,
          "_"
        );

      const storageKey =
        `resumes/${identity.subject}/${Date.now()}-${safeFileName}`;

      const command =
        new PutObjectCommand({
          Bucket: bucket,

          Key:
            storageKey,

          ContentType:
            "application/pdf",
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