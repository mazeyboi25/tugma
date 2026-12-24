import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import {
  ClerkProvider,
  useAuth,
} from "@clerk/react";

import {
  ConvexReactClient,
} from "convex/react";

import {
  ConvexProviderWithClerk,
} from "convex/react-clerk";

import AuthGate from "./components/auth/AuthGate";
import ErrorBoundary from "./components/layout/ErrorBoundary";

import "./styles/global.css";

const clerkPublishableKey =
  import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const convexUrl =
  import.meta.env.VITE_CONVEX_URL;

if (!clerkPublishableKey) {
  throw new Error(
    "Missing VITE_CLERK_PUBLISHABLE_KEY in .env.local"
  );
}

if (!convexUrl) {
  throw new Error(
    "Missing VITE_CONVEX_URL in .env.local"
  );
}

const convex =
  new ConvexReactClient(
    convexUrl
  );

// A page opened before an update asks for files that are gone, so it needs the new version.
// A page that has only just loaded doesn't: reloading that one could go on forever.
window.addEventListener("vite:preloadError", () => {
  if (performance.now() > 60_000) window.location.reload();
});

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <ErrorBoundary>
      <ClerkProvider
        publishableKey={
          clerkPublishableKey
        }
      >
        <ConvexProviderWithClerk
          client={convex}
          useAuth={useAuth}
        >
          <AuthGate />
        </ConvexProviderWithClerk>
      </ClerkProvider>
    </ErrorBoundary>
  </StrictMode>
);