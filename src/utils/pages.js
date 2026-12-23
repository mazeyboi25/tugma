export const PAGE_PATHS = {
  "For you": "/",
  Discover: "/discover",
  Saved: "/saved",
  Applications: "/applications",
  Career: "/career",
  Resume: "/resume",
  Profile: "/profile",
  Settings: "/settings",
};

// The job id in a /jobs/<id> address, or undefined.
export function jobIdFromPath(pathname) {
  return pathname.match(/^\/jobs\/([^/]+)\/?$/i)?.[1];
}

// The page name for an address, or undefined when no page lives there.
export function pageFromPath(pathname) {
  if (jobIdFromPath(pathname)) return "Discover";
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  return Object.keys(PAGE_PATHS).find((page) => PAGE_PATHS[page] === path);
}
