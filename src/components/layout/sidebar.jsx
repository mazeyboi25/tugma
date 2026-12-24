import {
  BriefcaseBusiness,
  Bookmark,
  ChartNoAxesColumnIncreasing,
  FileText,
  House,
  Settings,
  UserRound,
  Waypoints,
} from "lucide-react";

import { useEffect, useRef } from "react";
import { useUser } from "@clerk/react";

import { PAGE_PATHS } from "../../utils/pages";
import TugmaLogo from "../brand/TugmaLogo";
import "./Sidebar.css";

const navigation = [
  { label: "For you", icon: House },
  { label: "Discover", icon: BriefcaseBusiness },
  { label: "Saved", icon: Bookmark },
  { label: "Applications", icon: Waypoints },
  { label: "Career", icon: ChartNoAxesColumnIncreasing },
  { label: "Resume", icon: FileText },
  { label: "Profile", icon: UserRound },
];

// A real link, so it can be opened in a new tab or copied; plain clicks stay in the app.
function NavLink({ label, icon: Icon, active, onChange }) {
  function handleClick(event) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    onChange(label);
  }

  return (
    <a
      className={`sidebar-item ${active ? "sidebar-item--active" : ""}`}
      href={PAGE_PATHS[label]}
      aria-current={active ? "page" : undefined}
      onClick={handleClick}
    >
      <Icon size={18} strokeWidth={1.8} />
      <span>{label}</span>
    </a>
  );
}

function Sidebar({ activeItem, onChange }) {
  const { user } = useUser();
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Your account";
  const menuRef = useRef(null);

  // On phones the menu scrolls sideways: keep the current page's link in view.
  useEffect(() => {
    const menu = menuRef.current;
    const current = menu.querySelector("[aria-current]");
    if (current) menu.scrollLeft = current.offsetLeft - (menu.clientWidth - current.offsetWidth) / 2;
  }, [activeItem]);

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <TugmaLogo />
      </div>

      <nav className="sidebar__navigation" ref={menuRef}>
        <p className="sidebar__label">Workspace</p>
        <div className="sidebar__items">
          {navigation.map(({ label, icon }) => (
            <NavLink key={label} label={label} icon={icon} active={activeItem === label} onChange={onChange} />
          ))}
        </div>
      </nav>

      <div className="sidebar__bottom">
        <NavLink label="Settings" icon={Settings} active={activeItem === "Settings"} onChange={onChange} />

        <div className="sidebar-profile">
          <div className="sidebar-profile__avatar">
            <UserRound size={17} strokeWidth={1.8} />
          </div>
          <div className="sidebar-profile__identity">
            <strong>{name}</strong>
            <span>Job seeker</span>
          </div>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
