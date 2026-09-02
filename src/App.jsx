import AppShell from "./components/layout/AppShell";

function App() {
  return (
    <AppShell>
      {(activePage) => (
        <section>
          <h1 className="page-title">{activePage}</h1>

          <p className="page-description">
            Tugma helps you discover work based on what you can actually do.
          </p>
        </section>
      )}
    </AppShell>
  );
}

export default App;