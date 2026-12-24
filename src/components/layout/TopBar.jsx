import { UserButton } from "@clerk/react";
import "./TopBar.css";

// Clerk's own "Delete account" leaves everything in Tugma behind. The one in Settings deletes both.
const PROFILE = { appearance: { elements: { profileSection__danger: { display: "none" } } } };

function TopBar({ activePage }) {
  return (
    <header className="topbar">
      <strong className="topbar__title">{activePage}</strong>
      <UserButton userProfileProps={PROFILE} />
    </header>
  );
}

export default TopBar;
