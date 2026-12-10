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

  // Companies that post jobs. Only "verified" employers' jobs are shown.
  employers: defineTable({
    ownerId: v.id("users"),

    name: v.string(),

    registrationType: v.union(
      v.literal("DTI"),
      v.literal("SEC"),
      v.literal("CDA")
    ),

    registrationNumber: v.string(),

    website: v.optional(
      v.string()
    ),

    status: v.union(
      v.literal("pending"),
      v.literal("verified"),
      v.literal("rejected")
    ),

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_owner_id",
    ["ownerId"]
  ),

  jobs: defineTable({
    employerId: v.id("employers"),

    title: v.string(),

    description: v.string(),

    location: v.string(),

    setup: v.union(
      v.literal("Remote"),
      v.literal("Hybrid"),
      v.literal("On-site")
    ),

    type: v.union(
      v.literal("Full-time"),
      v.literal("Part-time"),
      v.literal("Contract"),
      v.literal("Internship")
    ),

    salaryMin: v.number(),

    salaryMax: v.number(),

    skills: v.array(
      v.string()
    ),

    status: v.union(
      v.literal("open"),
      v.literal("closed")
    ),

    postedAt: v.number(),

    updatedAt: v.number(),
  })
    .index(
      "by_status",
      ["status"]
    )
    .index(
      "by_employer_id",
      ["employerId"]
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

    createdAt: v.number(),

    updatedAt: v.number(),
  }).index(
    "by_user_id",
    ["userId"]
  ),
  
});