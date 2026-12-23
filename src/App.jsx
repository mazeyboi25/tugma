import AppShell from "./components/layout/AppShell";
import PageTransition from "./components/motion/PageTransition";
import ApplicationModal from "./components/applications/ApplicationModal";
import ApplicationToast from "./components/applications/ApplicationToast";
import { useApplications } from "./context/ApplicationsContext";

import ForYouPage from "./pages/ForYouPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import SavedPage from "./pages/SavedPage";
import DiscoverPage from "./pages/DiscoverPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ProfilePage from "./pages/ProfilePage";
import ResumePage from "./pages/ResumePage";
import CareerPage from "./pages/CareerPage";
import MessagesPage from "./pages/MessagesPage";
import SettingsPage from "./pages/SettingsPage";

import AuthGate from "./components/auth/AuthGate";

function renderPage(activePage, navigate) {
  if (activePage === "For you") return <ForYouPage onNavigate={navigate} />;
  if (activePage === "Saved") return <SavedPage />;
  if (activePage === "Discover") return <DiscoverPage />;
  if (activePage === "Applications") return <ApplicationsPage />;
  if (activePage === "Profile") return <ProfilePage />;
  if (activePage === "Resume") return <ResumePage />;
  if (activePage === "Career") return <CareerPage />;
  if (activePage === "Messages") return <MessagesPage />;
  if (activePage === "Settings") return <SettingsPage />;
  return <PlaceholderPage title={activePage} />;
}

function App() {
  const { confirmationMessage } = useApplications();

  return (
    <AuthGate>
      <AppShell>
        {(activePage, navigate) => (
          <PageTransition pageKey={activePage}>
            {renderPage(activePage, navigate)}
          </PageTransition>
        )}
      </AppShell>

      <ApplicationModal />

      <ApplicationToast
        message={confirmationMessage}
      />
    </AuthGate>
  );
}

export default App;
