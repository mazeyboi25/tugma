import AppShell from "./components/layout/AppShell";
import PageTransition from "./components/motion/PageTransition";

import ForYouPage from "./pages/ForYouPage";
import PlaceholderPage from "./pages/PlaceholderPage";

function renderPage(activePage) {
  if (activePage === "For you") {
    return <ForYouPage />;
  }

  return (
    <PlaceholderPage
      title={activePage}
    />
  );
}

function App() {
  return (
    <AppShell>
      {(activePage) => (
        <PageTransition pageKey={activePage}>
          {renderPage(activePage)}
        </PageTransition>
      )}
    </AppShell>
  );
}

export default App;