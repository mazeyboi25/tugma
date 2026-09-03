import AppShell from "./components/layout/AppShell";
import PageTransition from "./components/motion/PageTransition";

import ApplicationModal from "./components/applications/ApplicationModal";

import ForYouPage from "./pages/ForYouPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import SavedPage from "./pages/SavedPage";
import DiscoverPage from "./pages/DiscoverPage";

import ApplicationToast from "./components/applications/ApplicationToast";

import {
  useApplications,
} from "./context/ApplicationsContext";

import ApplicationsPage from "./pages/ApplicationsPage";

function renderPage(activePage) {
  if (activePage === "For you") {
    return <ForYouPage />;
  }

  if (activePage === "Saved") {
    return <SavedPage />;
  }

  if (activePage === "Discover") {
    return <DiscoverPage />;
  }

  if (activePage === "Applications") {
    return <ApplicationsPage />;
  }
  return (
    <PlaceholderPage
      title={activePage}
    />
  );
}

function App() {
  const {
  confirmationMessage,
} = useApplications();
  return (
    <>
      <AppShell>
        {(activePage) => (
          <PageTransition pageKey={activePage}>
            {renderPage(activePage)}
          </PageTransition>
        )}
      </AppShell>

      <ApplicationModal />
      <ApplicationToast message={confirmationMessage} />
    </>
  );
}

export default App;