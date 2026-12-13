import { UserButton } from "@clerk/react";
import "./TopBar.css";

function TopBar({ activePage }) {
  return (
    <header className="topbar">
      <strong className="topbar__title">{activePage}</strong>
      <UserButton />
    </header>
  );
}

export default TopBar;
