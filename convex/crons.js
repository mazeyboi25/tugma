import { cronJobs } from "convex/server";

import { internal } from "./_generated/api";

const crons = cronJobs();

// Himalayas asks integrators to re-read the feed daily and drop closed jobs; its feed is
// CDN-cached for hours, so syncing more often mostly costs database bandwidth. 19:00 UTC is
// 3 in the morning in the Philippines, when few people have the list open.
crons.daily(
  "sync job listings",
  { hourUTC: 19, minuteUTC: 0 },
  internal.jobSync.syncAll
);

crons.daily(
  "forget the limits of deleted accounts",
  { hourUTC: 19, minuteUTC: 30 },
  internal.users.forgetLimits
);

export default crons;
