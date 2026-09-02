import { Bell, Search } from "lucide-react";
import "./TopBar.css";

function TopBar({ activePage }) {
    return (
        <header className="topbar">
            <div className="topbar__page">
                <span className="topbar__eyebrow">Candidate workspace</span>
                <strong>{activePage}</strong>
                    </div>

            <div className="topbar__actions">
                <label className="topbar-search">
                    <Search size={17} strokeWidth={1.8} />
                    
                    <input
                        type="text"
                        placeholder="Serach jobs, companies, skills..."
                    />

                    <span className="topbar-search__shortcut">⌘ K</span>
                    </label>

                    <button
                        className="topbar_notification"
                        type="button"
                        aria-label="Notifications"
                    >
                        <Bell size={18} strokeWidth={1.8} />
                        <span />
                    </button>
                </div>     
        </header>
    );
}

export default TopBar;
