import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";

import {
  SavedJobsProvider,
} from "./context/SavedJobsContext";

import {
  ApplicationsProvider,
} from "./context/ApplicationsContext";

import "./styles/global.css";

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <ApplicationsProvider>
      <SavedJobsProvider>
        <App />
      </SavedJobsProvider>
    </ApplicationsProvider>
  </StrictMode>
);