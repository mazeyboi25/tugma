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

import App from "./App";

import {
  SavedJobsProvider,
} from "./context/SavedJobsContext";

import {
  ApplicationsProvider,
} from "./context/ApplicationsContext";

import {
  ProfileProvider,
} from "./context/ProfileContext";

import {
  EvidenceProvider,
} from "./context/EvidenceContext";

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

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <ClerkProvider
      publishableKey={
        clerkPublishableKey
      }
    >
      <ConvexProviderWithClerk
        client={convex}
        useAuth={useAuth}
      >
        <ProfileProvider>
          <EvidenceProvider>
            <ApplicationsProvider>
              <SavedJobsProvider>
                <App />
              </SavedJobsProvider>
            </ApplicationsProvider>
          </EvidenceProvider>
        </ProfileProvider>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  </StrictMode>
);