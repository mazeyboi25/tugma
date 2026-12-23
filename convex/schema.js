import {
  defineSchema,
  defineTable,
} from "convex/server";

import {
  v,
} from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),

    name: v.optional(
      v.string()
    ),

    email: v.optional(
      v.string()
    ),

    imageUrl: v.optional(
      v.string()
    ),

    // Throttles presigned resume uploads (see resumes.claimUploadSlot).
    lastResumeUploadAt: v.optional(
      v.number()
    ),

    // Throttles reading a resume's text (see resumes.claimReadSlot).
    lastResumeReadAt: v.optional(
      v.number()
    ),

    // Resume improver trial (see convex/lib/improver.js).
    improver: v.optional(
      v.object({
        runs: v.number(),
        startedAt: v.number(),
        lastRunAt: v.number(),
      })
    ),

    createdAt: v.number(),
  }).index(
    "by_clerk_id",
    ["clerkId"]
  ),

  profiles: defineTable({
    userId: v.id("users"),

    headline: v.optional(
      v.string()
    ),

    location: v.optional(
      v.string()
    ),

    about: v.optional(
      v.string()
    ),

    skills: v.array(
      v.string()
    ),

    targetRoles: v.array(
      v.string()
    ),

    workSetup: v.optional(
      v.string()
    ),

    minimumSalary: v.optional(
      v.number()
    ),

    preferredLocation: v.optional(
      v.string()
    ),

    educationDegree: v.optional(
      v.string()
    ),

    educationSchool: v.optional(
      v.string()
    ),

    educationStartYear: v.optional(
      v.number()
    ),

    educationEndYear: v.optional(
      v.string()
    ),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),

  // Listings pulled from external job APIs (see convex/jobSync.js). Never edited by users.
  jobs: defineTable({
    source: v.union(
      v.literal("himalayas"),
      v.literal("jobicy"),
      v.literal("lever")
    ),

    externalId: v.string(),

    title: v.string(),

    company: v.string(),

    companyLogo: v.optional(
      v.string()
    ),

    location: v.string(),

    setup: v.string(),

    type: v.string(),

    salaryMin: v.optional(
      v.number()
    ),

    salaryMax: v.optional(
      v.number()
    ),

    salaryCurrency: v.optional(
      v.string()
    ),

    salaryPeriod: v.optional(
      v.string()
    ),

    description: v.string(),

    tags: v.array(
      v.string()
    ),

    skills: v.array(
      v.string()
    ),

    applyUrl: v.string(),

    sourceUrl: v.string(),

    postedAt: v.number(),

    expiresAt: v.optional(
      v.number()
    ),

    // Last sync that saw this job; jobs the sources stop returning get removed.
    fetchedAt: v.number(),
  })
    .index(
      "by_source_external",
      ["source", "externalId"]
    )
    .index(
      "by_posted",
      ["postedAt"]
    )
    .index(
      "by_fetched",
      ["fetchedAt"]
    )
    .index(
      "by_expires",
      ["expiresAt"]
    ),

  applications: defineTable({
    userId: v.id("users"),

    jobId: v.string(),

    title: v.string(),

    company: v.string(),

    location: v.string(),

    setup: v.string(),

    salary: v.string(),

    match: v.number(),

    resume: v.string(),

    status: v.string(),

    appliedAt: v.string(),

    timeline: v.array(
      v.object({
        id: v.string(),

        label: v.string(),

        date: v.string(),
      })
    ),

    notes: v.optional(v.string()),

    // "YYYY-MM-DD", the day the candidate wants to chase this up.
    followUpOn: v.optional(v.string()),

    createdAt: v.number(),

    updatedAt: v.number(),
  })
    .index(
      "by_user_id",
      ["userId"]
    )
    .index(
      "by_user_job",
      [
        "userId",
        "jobId",
      ]
    ),

    savedJobs: defineTable({
  userId: v.id("users"),

  jobId: v.string(),

  createdAt: v.number(),
})
  .index(
    "by_user_id",
    ["userId"]
  )
  .index(
    "by_user_job",
    [
      "userId",
      "jobId",
    ]
  ),

    projects: defineTable({
    userId: v.id("users"),

    name: v.string(),

    url: v.string(),

    summary: v.string(),

    skills: v.array(
      v.string()
    ),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),

  certificates: defineTable({
    userId: v.id("users"),

    name: v.string(),

    issuer: v.string(),

    year: v.string(),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),

  evidenceLinks: defineTable({
    userId: v.id("users"),

    label: v.string(),

    url: v.string(),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),
  
    resumes: defineTable({
    userId: v.id("users"),

    fileName: v.string(),

    sizeBytes: v.number(),

    mimeType: v.string(),

    storageKey: v.optional(
      v.string()
    ),

    // Latest suggestions for this file; cleared when another resume is uploaded.
    improvement: v.optional(
      v.object({
        suggestions: v.array(
          v.object({
            original: v.string(),
            improved: v.string(),
            reason: v.string(),
          })
        ),
        questions: v.array(v.string()),
      })
    ),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),
  
});