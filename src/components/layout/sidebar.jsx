import {
  BriefcaseBusiness,
  Bookmark,
  ChartNoAxesColumnIncreasing,
  FileText,
  House,
  MessageCircle,
  Settings,
  UserRound,
  Waypoints,
} from "lucide-react";

import { useUser } from "@clerk/react";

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
  { label: "Messages", icon: MessageCircle },
];

function Sidebar({ activeItem = "For you", onChange }) {
  const { user } = useUser();
  const name = user?.fullName || user?.primaryEmailAddress?.emailAddress || "Your account";

  return (
    <aside className="sidebar">
      <div className="sidebar__brand">
        <TugmaLogo />
      </div>

      <nav className="sidebar__navigation">
        <p className="sidebar__label">Workspace</p>
        <div className="sidebar__items">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = activeItem === item.label;
            return (
              <button
                className={`sidebar-item ${active ? "sidebar-item--active" : ""}`}
                key={item.label}
                onClick={() => onChange?.(item.label)}
                type="button"
              >
                <Icon size={18} strokeWidth={1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <div className="sidebar__bottom">
        <button className={`sidebar-item ${activeItem === "Settings" ? "sidebar-item--active" : ""}`} type="button" onClick={() => onChange?.("Settings")}>
          <Settings size={18} strokeWidth={1.8} />
          <span>Settings</span>
        </button>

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
