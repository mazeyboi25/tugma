import AppShell from "./components/layout/AppShell";
import PageTransition from "./components/motion/PageTransition";

import ForYouPage from "./pages/ForYouPage";
import PlaceholderPage from "./pages/PlaceholderPage";

import SavedPage from "./pages/SavedPage";
import DiscoverPage from "./pages/DiscoverPage";

import ApplicationModal from "./components/applications/ApplicationModal";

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
  
  return (
    <PlaceholderPage
      title={activePage}
    />
  );
}

function App() {
  return (
    <>
    <AppShell>
      {(activePage) => (
        <PageTransition pageKey={activePage}>
          {renderPage(activePage)}
        </PageTransition>
      )}
    </AppShell>
    </>
  );
}

export default App;