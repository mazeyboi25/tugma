/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as applications from "../applications.js";
import type * as crons from "../crons.js";
import type * as evidence from "../evidence.js";
import type * as improver from "../improver.js";
import type * as jobSync from "../jobSync.js";
import type * as jobs from "../jobs.js";
import type * as lib_applications from "../lib/applications.js";
import type * as lib_improver from "../lib/improver.js";
import type * as lib_jobSources from "../lib/jobSources.js";
import type * as lib_jobView from "../lib/jobView.js";
import type * as lib_limits from "../lib/limits.js";
import type * as lib_matching from "../lib/matching.js";
import type * as lib_skills from "../lib/skills.js";
import type * as profiles from "../profiles.js";
import type * as resumeImprover from "../resumeImprover.js";
import type * as resumeStorage from "../resumeStorage.js";
import type * as resumes from "../resumes.js";
import type * as savedJobs from "../savedJobs.js";
import type * as users from "../users.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  applications: typeof applications;
  crons: typeof crons;
  evidence: typeof evidence;
  improver: typeof improver;
  jobSync: typeof jobSync;
  jobs: typeof jobs;
  "lib/applications": typeof lib_applications;
  "lib/improver": typeof lib_improver;
  "lib/jobSources": typeof lib_jobSources;
  "lib/jobView": typeof lib_jobView;
  "lib/limits": typeof lib_limits;
  "lib/matching": typeof lib_matching;
  "lib/skills": typeof lib_skills;
  profiles: typeof profiles;
  resumeImprover: typeof resumeImprover;
  resumeStorage: typeof resumeStorage;
  resumes: typeof resumes;
  savedJobs: typeof savedJobs;
  users: typeof users;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
