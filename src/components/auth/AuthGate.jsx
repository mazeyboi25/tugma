import { SignInButton, SignUpButton } from "@clerk/react";
import { Authenticated, AuthLoading, Unauthenticated } from "convex/react";

import TugmaLogo from "../brand/TugmaLogo";
import UserSync from "./UserSync";
import "./AuthGate.css";

function AuthGate({ children }) {
  return (
    <>
      <AuthLoading>
        <div className="auth-screen" aria-busy="true">
          <TugmaLogo />
        </div>
      </AuthLoading>

      <Unauthenticated>
        <main className="auth-screen">
          <div className="auth-card">
            <TugmaLogo />
            <h1>Find work that fits your skills</h1>
            <p>
              Real remote jobs open to the Philippines, matched against the
              skills on your profile.
            </p>

            <div className="auth-card__actions">
              <SignUpButton mode="modal">
                <button className="auth-button auth-button--primary" type="button">
                  Create account
                </button>
              </SignUpButton>

              <SignInButton mode="modal">
                <button className="auth-button" type="button">
                  Sign in
                </button>
              </SignInButton>
            </div>
          </div>
        </main>
      </Unauthenticated>

      <Authenticated>
        <UserSync />
        {children}
      </Authenticated>
    </>
  );
}

export default AuthGate;
