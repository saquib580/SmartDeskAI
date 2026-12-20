
import { Bell, Search } from "lucide-react";
import { useLocation } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

const pageNames = {
  "/dashboard": "Dashboard",
  "/tickets": "Tickets",
  "/knowledge-base": "Knowledge Base",
  "/ai-assistant": "AI Assistant",
  "/analytics": "Analytics",
  "/settings": "Settings",
};

function Header() {
  const location = useLocation();
  const { user } = useAuth();

  const pageName = pageNames[location.pathname] || "Workspace";

  const fullName = user?.full_name || "User";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("");

  return (
    <header className="topbar">

      <div className="breadcrumb">
        <span>Workspace</span>
        <span>/</span>
        <strong>{pageName}</strong>
      </div>

      <div className="topbar-actions">

        <div className="header-search">
          <Search size={16} />

          <input
            type="search"
            placeholder="Search workspace..."
            aria-label="Search workspace"
          />
        </div>

        <button
          type="button"
          className="header-icon-button"
          aria-label="Notifications"
        >
          <Bell size={19} />
          <span className="notification-indicator" />
        </button>

        <div
          className="header-avatar"
          title={fullName}
          aria-label={`Logged in as ${fullName}`}
        >
          {initials || "U"}
        </div>

      </div>
    </header>
  );
}

export default Header;
