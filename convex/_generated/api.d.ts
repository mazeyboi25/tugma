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
import type * as convex from "../convex.js";
import type * as employers from "../employers.js";
import type * as evidence from "../evidence.js";
import type * as jobs from "../jobs.js";
import type * as lib_jobView from "../lib/jobView.js";
import type * as profiles from "../profiles.js";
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
  convex: typeof convex;
  employers: typeof employers;
  evidence: typeof evidence;
  jobs: typeof jobs;
  "lib/jobView": typeof lib_jobView;
  profiles: typeof profiles;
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
