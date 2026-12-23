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

// The page name for an address, or undefined when no page lives there.
export function pageFromPath(pathname) {
  const path = pathname.toLowerCase().replace(/\/+$/, "") || "/";
  return Object.keys(PAGE_PATHS).find((page) => PAGE_PATHS[page] === path);
}
