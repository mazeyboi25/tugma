const relativeTime = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export function formatPosted(postedAt) {
  const hours = Math.round((postedAt - Date.now()) / 3_600_000);
  if (hours > -24) return relativeTime.format(hours, "hour");
  return relativeTime.format(Math.round(hours / 24), "day");
}
