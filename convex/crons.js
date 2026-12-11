import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

const crons = cronJobs();

// Himalayas asks integrators to re-read the feed daily and drop closed jobs; its feed is
// CDN-cached for hours, so syncing more often mostly costs database bandwidth.
crons.interval(
  "sync job listings",
  { hours: 24 },
  internal.jobSync.syncAll,
  {}
);

export default crons;
