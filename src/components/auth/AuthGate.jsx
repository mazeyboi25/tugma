import {
  SignInButton,
  SignUpButton,
  UserButton,
} from "@clerk/react";

import {
  Authenticated,
  AuthLoading,
  Unauthenticated,
} from "convex/react";

import UserSync from "./UserSync";

function AuthGate({
  children,
}) {
  return (
    <>
      <AuthLoading>
        <div>
          Loading Tugma...
        </div>
      </AuthLoading>

      <Unauthenticated>
        <div
          style={{
            minHeight: "100vh",
            display: "grid",
            placeItems: "center",
            background: "#F5F6F2",
          }}
        >
          <div
            style={{
              width: "min(420px, calc(100vw - 40px))",
              padding: "32px",
              background: "#FCFCF9",
              border: "1px solid #DDE4DF",
              borderRadius: "18px",
            }}
          >
            <h1>
              Welcome to Tugma
            </h1>

            <p>
              Sign in or create an account
              to continue.
            </p>

            <div
              style={{
                marginTop: "20px",
                display: "flex",
                gap: "8px",
              }}
            >
              <SignInButton mode="modal">
                <button type="button">
                  Sign in
                </button>
              </SignInButton>

              <SignUpButton mode="modal">
                <button type="button">
                  Create account
                </button>
              </SignUpButton>
            </div>
          </div>
        </div>
      </Unauthenticated>

      <Authenticated>
        <UserSync />
        <div
          style={{
            position: "fixed",
            top: "16px",
            right: "18px",
            zIndex: 500,
          }}
        >
          <UserButton />
        </div>

        {children}
      </Authenticated>
    </>
  );
}

export default AuthGate;