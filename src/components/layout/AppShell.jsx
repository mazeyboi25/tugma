import { useState } from "react";

import Sidebar from "./sidebar";
import TopBar from "./TopBar";
import "./AppShell.css";

function AppShell({ children }) {
  const [activeItem, setActiveItem] = useState("For you");

  return (
    <div className="app-shell">
      <Sidebar
        activeItem={activeItem}
        onChange={setActiveItem}
      />

      <div className="app-shell__main">
        <TopBar activePage={activeItem} />

        <main className="app-shell__content">
          {typeof children === "function"
            ? children(activeItem, setActiveItem)
            : children}
        </main>
      </div>
    </div>
  );
}

export default AppShell;
