import { lazy, Suspense, useEffect, useState } from "react";
import { ClerkFailed } from "@clerk/react";
import { useConvexAuth } from "convex/react";

import PublicSite from "../../pages/PublicSite";
import { readStoredValue, writeStoredValue } from "../../utils/localStorage";
import TugmaLogo from "../brand/TugmaLogo";
import "./AuthGate.css";

const SIGNED_IN_KEY = "tugma.signedIn";

// Visitors never download the signed-in screens. Someone signed in last time gets them right away.
const loadApp = () => import("../../App");
const App = lazy(loadApp);
if (readStoredValue(SIGNED_IN_KEY, false)) loadApp().catch(() => {}); // lazy() reports it

function AuthGate() {
  const { isLoading, isAuthenticated } = useConvexAuth();
  // Whether this browser was signed in last time. Only decides what shows while sign-in loads.
  const [wasSignedIn] = useState(() => readStoredValue(SIGNED_IN_KEY, false));

  useEffect(() => {
    if (!isLoading) writeStoredValue(SIGNED_IN_KEY, isAuthenticated);
  }, [isLoading, isAuthenticated]);

  if (isAuthenticated) {
    return (
      <Suspense fallback={<div className="auth-screen" aria-busy="true"><TugmaLogo /></div>}>
        <App />
      </Suspense>
    );
  }

  if (isLoading && wasSignedIn) {
    return (
      <div className="auth-screen" aria-busy="true">
        <TugmaLogo />
        <ClerkFailed>
          <p role="alert">Sign-in couldn't load. Check your connection, then reload the page.</p>
        </ClerkFailed>
      </div>
    );
  }

  return <PublicSite />;
}

export default AuthGate;
