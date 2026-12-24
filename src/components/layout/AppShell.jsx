import { useEffect, useState } from "react";

import { PAGE_PATHS, pageFromPath } from "../../utils/pages";
import Sidebar from "./sidebar";
import TopBar from "./TopBar";
import "./AppShell.css";

// A reload closes any open panel but keeps its history entry, so the next Back would do nothing.
if (window.history.state?.dialog) window.history.back();

function AppShell({ children }) {
  const [path, setPath] = useState(window.location.pathname);
  const activePage = pageFromPath(path) ?? "Page not found";

  // Back and forward buttons.
  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname);
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  useEffect(() => {
    document.title = activePage === "For you" ? "Tugma" : `${activePage} · Tugma`;
  }, [activePage]);

  function navigate(page) {
    const next = PAGE_PATHS[page];
    if (next !== window.location.pathname) window.history.pushState(null, "", next);
    setPath(next);
    window.scrollTo(0, 0);
  }

  return (
    <div className="app-shell">
      <Sidebar
        activeItem={activePage}
        onChange={navigate}
      />

      <div className="app-shell__main">
        <TopBar activePage={activePage} />

        <main className="app-shell__content">
          {children(activePage, navigate)}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
