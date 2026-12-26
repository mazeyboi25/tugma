// A small in-memory stand-in for Convex, so tests can run the app's own backend functions.
import { registerHooks } from "node:module";
import { getFunctionName } from "convex/server";

import schema from "../convex/schema.js";

// Convex allows imports without ".js"; plain Node doesn't.
registerHooks({
  resolve(name, context, next) {
    try {
      return next(name, context);
    } catch (error) {
      if (!name.startsWith(".")) throw error;
      return next(`${name}.js`, context);
    }
  },
});

// Convex sorts a missing field before any value.
const compare = (a, b) => (a === b ? 0 : a === undefined ? -1 : b === undefined ? 1 : a < b ? -1 : 1);
const RANGE = { eq: (c) => c === 0, gt: (c) => c > 0, gte: (c) => c >= 0, lt: (c) => c < 0, lte: (c) => c <= 0 };

// Throws when a value doesn't fit a validator, as the real database does.
function check(type, value, at) {
  const fail = () => {
    throw new Error(`${at} should be ${type.type}, got ${JSON.stringify(value)}`);
  };
  const fits = {
    any: () => true,
    null: () => value === null,
    string: () => typeof value === "string",
    boolean: () => typeof value === "boolean",
    number: () => typeof value === "number",
    literal: () => value === type.value,
    id: () => typeof value === "string" && value.startsWith(`${type.tableName}:`),
    array: () => Array.isArray(value) && value.every((item, i) => check(type.value, item, `${at}[${i}]`)),
    union: () => type.value.some((option) => {
      try {
        return check(option, value, at);
      } catch {
        return false;
      }
    }),
    object: () => Object.keys(value).every((key) => value[key] === undefined || type.value[key]) &&
      Object.entries(type.value).every(([key, { fieldType, optional }]) =>
        value[key] === undefined ? optional : check(fieldType, value[key], `${at}.${key}`)),
  };
  if (!fits[type.type]()) fail();
  return true;
}

export function createBackend() {
  let tables = Object.fromEntries(Object.keys(schema.tables).map((name) => [name, new Map()]));
  let created = 0;
  const scheduled = []; // kept for the test to run

  const tableOf = (id) => id.split(":")[0];

  function store(table, { _id, _creationTime, ...fields }) {
    const kept = Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
    check(schema.tables[table].validator.json, kept, table);
    tables[table].set(_id, { ...structuredClone(kept), _id, _creationTime });
    return _id;
  }

  function existing(id) {
    const row = tables[tableOf(id)].get(id);
    if (!row) throw new Error(`${id} doesn't exist`);
    return row;
  }

  function query(table) {
    let index = [];
    let conditions = [];
    let direction = 1;

    const rows = () =>
      [...tables[table].values()]
        .filter((row) => conditions.every(([op, field, value]) => RANGE[op](compare(row[field], value))))
        .sort((a, b) => [...index, "_creationTime"].reduce((order, field) => order || compare(a[field], b[field]), 0) * direction)
        .map((row) => structuredClone(row));

    const chain = {
      withIndex(name, build) {
        // Every table has this one built in.
        index = name === "by_creation_time" ? [] : schema.tables[table][" indexes"]().find(({ indexDescriptor }) => indexDescriptor === name).fields;
        const range = new Proxy({}, {
          get: (_, op) => (field, value) => {
            conditions.push([op, field, value]);
            return range;
          },
        });
        build?.(range);
        return chain;
      },
      order(order) {
        direction = order === "desc" ? -1 : 1;
        return chain;
      },
      collect: async () => rows(),
      take: async (count) => rows().slice(0, count),
      first: async () => rows()[0] ?? null,
      unique: async () => {
        const [row, second] = rows();
        if (second) throw new Error(`More than one row in ${table}`);
        return row ?? null;
      },
    };
    return chain;
  }

  const db = {
    query,
    normalizeId: (table, id) => (id.startsWith(`${table}:`) ? id : null),
    get: async (id) => structuredClone(tables[tableOf(id)].get(id) ?? null),
    insert: async (table, fields) => store(table, { ...fields, _id: `${table}:${++created}`, _creationTime: Date.now() + created / 1000 }),
    patch: async (id, changes) => void store(tableOf(id), { ...existing(id), ...changes }),
    replace: async (id, fields) => void store(tableOf(id), { ...fields, _id: id, _creationTime: existing(id)._creationTime }),
    delete: async (id) => void tables[tableOf(id)].delete(existing(id)._id),
  };

  // Runs "file:function" (or an api/internal reference) as the signed-in person `clerkId`, or signed out.
  async function run(ref, args = {}, clerkId) {
    const [file, name] = (typeof ref === "string" ? ref : getFunctionName(ref)).split(":");
    const fn = (await import(`../convex/${file}.js`))[name];
    check(JSON.parse(fn.exportArgs()), args, "args");

    const call = (inner, innerArgs) => run(inner, innerArgs, clerkId);
    const ctx = {
      auth: { getUserIdentity: async () => (clerkId ? { subject: clerkId, name: clerkId } : null) },
      ...(fn.isAction ? { runQuery: call, runMutation: call, scheduler: { runAfter: async (ms, later, laterArgs) => void scheduled.push([later, laterArgs]) } } : { db }),
    };

    const before = Object.fromEntries(Object.entries(tables).map(([table, rows]) => [table, new Map(rows)]));
    try {
      return await fn._handler(ctx, args);
    } catch (error) {
      if (fn.isMutation) tables = before; // a failed mutation changes nothing
      throw error;
    }
  }

  return { run, db, scheduled, rows: (table) => [...tables[table].values()] };
}
