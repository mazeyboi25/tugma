import { useState } from "react";
import Sidebar from "../Sidebar";
import "./AppShell.css";

function AppShell({ children }) {
  const [activeItem, setActiveItem] = useState("For you");

  return (
    <div className="app-shell">
      <Sidebar
        activeItem={activeItem}
        onChange={setActiveItem}
      />

      <main className="app-shell__content">
        {typeof children === "function"
          ? children(activeItem)
          : children}
      </main>
    </div>
  );
}

export default AppShell;