import AppShell from "./components/layout/AppShell";
import PageTransition from "./components/motion/PageTransition";

function App() {
  return (
    <AppShell>
      {(activePage) => (
        <PageTransition pageKey={activePage}>
          <section>
            <h1 className="page-title">{activePage}</h1>

            <p className="page-description">
              Tugma helps you discover work based on what you can actually do.
            </p>
          </section>
        </PageTransition>
      )}
    </AppShell>
  );
}

export default App;