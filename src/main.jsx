import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { SavedJobsProvider } from "./context/SavedJobsContext";
import { ApplicationsProvider } from "./context/ApplicationsContext";
import { ProfileProvider } from "./context/ProfileContext";
import { EvidenceProvider } from "./context/EvidenceContext";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ProfileProvider>
      <EvidenceProvider>
        <ApplicationsProvider>
          <SavedJobsProvider><App /></SavedJobsProvider>
        </ApplicationsProvider>
      </EvidenceProvider>
    </ProfileProvider>
  </StrictMode>
);
