import { useEffect, useState } from "react";
import { ClerkFailed, SignInButton, SignUpButton } from "@clerk/react";

import TugmaLogo from "../components/brand/TugmaLogo";
import { jobIdFromPath } from "../utils/pages";
import PublicHomePage from "./PublicHomePage";
import PublicJobPage from "./PublicJobPage";
import "./PublicSite.css";

// What visitors see before signing in: the job list, and one page per job.
function PublicSite() {
  const [path, setPath] = useState(window.location.pathname);
  const jobId = jobIdFromPath(path);
  // Once opened, the list stays mounted behind a job so going back keeps the search and place.
  const [homeOpened, setHomeOpened] = useState(!jobId);
  if (!jobId && !homeOpened) setHomeOpened(true);

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    if (!jobId) document.title = "Tugma: jobs in the Philippines";
  }, [jobId]);

  // Leaving a job returns keyboard and screen reader users to its row in the list.
  useEffect(() => {
    if (!jobId) return;
    return () => {
      const row = document.querySelector(`.public-job-row a[href="/jobs/${CSS.escape(jobId)}"]`);
      (row ?? document.querySelector(".public-search h1"))?.focus({ preventScroll: true });
    };
  }, [jobId]);

  // For real links: plain clicks stay in the app, modified clicks open a new tab as usual.
  function follow(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const next = event.currentTarget.pathname;
    if (next !== window.location.pathname) window.history.pushState({ fromTugma: true }, "", next);
    setPath(next);
    window.scrollTo(0, 0);
  }

  // Back to the same place in the list, or to its top when the job was opened directly.
  function backToList(event) {
    if (!window.history.state?.fromTugma) return follow(event);
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    window.history.back();
  }

  return (
    <div className="public-site">
      <header className="public-header">
        <a href="/" onClick={follow} aria-label="Tugma home">
          <TugmaLogo />
        </a>

        <div className="public-header__actions">
          <SignInButton mode="modal">
            <button className="public-button public-button--quiet" type="button">Sign in</button>
          </SignInButton>
          <SignUpButton mode="modal">
            <button className="public-button" type="button">Create account</button>
          </SignUpButton>
        </div>
      </header>

      <ClerkFailed>
        <p className="public-notice" role="alert">
          Sign-in couldn't load. Reload to try again.
        </p>
      </ClerkFailed>

      <main>
        {homeOpened && (
          <div hidden={Boolean(jobId)}>
            <PublicHomePage onFollow={follow} />
          </div>
        )}
        {jobId && <PublicJobPage key={jobId} jobId={jobId} onBack={backToList} />}
      </main>

      <footer className="public-footer">
        <p>
          Listings come from{" "}
          <a href="https://himalayas.app" target="_blank" rel="noopener noreferrer">Himalayas</a>,{" "}
          <a href="https://jobicy.com" target="_blank" rel="noopener noreferrer">Jobicy</a> and
          employers' own job pages on{" "}
          <a href="https://www.lever.co" target="_blank" rel="noopener noreferrer">Lever</a>, and are
          updated every day. Tugma is not the employer.
        </p>
      </footer>
    </div>
  );
}

export default PublicSite;
