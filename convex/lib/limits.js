// Size caps for user-written data, so one account can't bloat the shared database.
export const LIMITS = {
  short: 200, // names, labels, headline, location, school, year
  url: 2048,
  long: 5000, // summaries, about
  listItems: 50, // skills, target roles
  listItem: 80,
  rowsPerUser: 50, // projects, certificates, links
  savedJobs: 300,
  applications: 500,
};

export function checkText(field, value, max) {
  if (value.length > max) {
    throw new Error(`${field} is too long (max ${max} characters)`);
  }
}

export function checkList(field, list, maxItems = LIMITS.listItems, maxLength = LIMITS.listItem) {
  if (list.length > maxItems) {
    throw new Error(`Too many ${field} (max ${maxItems})`);
  }
  for (const item of list) checkText(field, item, maxLength);
}

// "Excel, data entry" as separate items added to `kept`, without repeats. A comma inside
// brackets doesn't split: "MS Office (Word, Excel)".
export function splitList(text, kept = []) {
  const items = [...kept];
  for (const part of text.split(/[,;\n](?![^(]*\))/)) {
    const item = part.trim();
    if (item && !items.some((other) => other.toLowerCase() === item.toLowerCase())) items.push(item);
  }
  return items;
}

export function checkYear(field, value) {
  if (!Number.isInteger(value) || value < 1900 || value > 2200) {
    throw new Error(`${field} must be a four-digit year`);
  }
}

export function checkUrl(field, value) {
  checkText(field, value, LIMITS.url);
  // Rendered as links: only allow web URLs (blocks javascript:, data:, etc.).
  if (value && !/^https?:\/\//i.test(value)) {
    throw new Error(`${field} must start with http:// or https://`);
  }
}

// Throws once the caller already has `max` rows in a by_user_id-indexed table.
export async function checkRowCap(ctx, table, userId, max = LIMITS.rowsPerUser) {
  const rows = await ctx.db
    .query(table)
    .withIndex("by_user_id", (q) => q.eq("userId", userId))
    .take(max);
  if (rows.length >= max) {
    throw new Error(`You can save at most ${max} of these`);
  }
}
