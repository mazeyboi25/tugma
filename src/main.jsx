import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App";

import {
  SavedJobsProvider,
} from "./context/SavedJobsContext";

import "./styles/global.css";

createRoot(
  document.getElementById("root")
).render(
  <StrictMode>
    <SavedJobsProvider>
      <App />
    </SavedJobsProvider>
  </StrictMode>
);