import AppShell from "./components/layout/AppShell";
import ErrorBoundary from "./components/layout/ErrorBoundary";
import LoadingText from "./components/layout/LoadingText";
import PageTransition from "./components/motion/PageTransition";
import UserSync from "./components/auth/UserSync";
import { ApplicationsProvider, useApplications } from "./context/ApplicationsContext";
import { EvidenceProvider } from "./context/EvidenceContext";
import { ProfileProvider, useProfile } from "./context/ProfileContext";
import { SavedJobsProvider, useSavedJobs } from "./context/SavedJobsContext";

import ForYouPage from "./pages/ForYouPage";
import NotFoundPage from "./pages/NotFoundPage";
import SavedPage from "./pages/SavedPage";
import DiscoverPage from "./pages/DiscoverPage";
import ApplicationsPage from "./pages/ApplicationsPage";
import ProfilePage from "./pages/ProfilePage";
import ResumePage from "./pages/ResumePage";
import CareerPage from "./pages/CareerPage";
import SettingsPage from "./pages/SettingsPage";

function renderPage(activePage, navigate) {
  if (activePage === "For you") return <ForYouPage onNavigate={navigate} />;
  if (activePage === "Saved") return <SavedPage />;
  if (activePage === "Discover") return <DiscoverPage />;
  if (activePage === "Applications") return <ApplicationsPage />;
  if (activePage === "Profile") return <ProfilePage />;
  if (activePage === "Resume") return <ResumePage />;
  if (activePage === "Career") return <CareerPage />;
  if (activePage === "Settings") return <SettingsPage />;
  return <NotFoundPage />;
}

function Pages() {
  const { isProfileLoading } = useProfile();
  const { isSavedJobsLoading } = useSavedJobs();
  const { isApplicationsLoading } = useApplications();
  // Pages wait for the person's own data: without it they would look as if it were lost.
  const isLoading = isProfileLoading || isSavedJobsLoading || isApplicationsLoading;

  return (
    <AppShell>
      {(activePage, navigate) => (
        <PageTransition pageKey={activePage}>
          <ErrorBoundary>
            {isLoading
              ? <p role="status"><LoadingText>Loading…</LoadingText></p>
              : renderPage(activePage, navigate)}
          </ErrorBoundary>
        </PageTransition>
      )}
    </AppShell>
  );
}

// Everything behind sign-in. components/auth/AuthGate.jsx loads it only for signed-in people.
function App() {
  return (
    <ProfileProvider>
      <EvidenceProvider>
        <ApplicationsProvider>
          <SavedJobsProvider>
            <UserSync />
            <Pages />
          </SavedJobsProvider>
        </ApplicationsProvider>
      </EvidenceProvider>
    </ProfileProvider>
  );
}

export default App;
