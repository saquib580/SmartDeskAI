
import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Ticket,
  BookOpen,
  Bot,
  ChartNoAxesCombined,
  Settings,
  Sparkles,
  LogOut,
  Users,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Tickets", path: "/tickets", icon: Ticket },
  { label: "Knowledge Base", path: "/knowledge-base", icon: BookOpen },
  { label: "AI Assistant", path: "/ai-assistant", icon: Bot },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);

  const fullName = user?.full_name || "User";

  const initials = fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((name) => name.charAt(0).toUpperCase())
    .join("");

  const role = user?.roles?.join(", ") || "Employee";
  const isAdmin = user?.roles?.includes("Admin");

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      await logout();
    } finally {
      navigate("/login", { replace: true });
      setLoggingOut(false);
    }
  };

  return (
    <aside className="sidebar">

      {/* Brand */}
      <div className="brand">
        <div className="brand-icon">
          <Sparkles size={21} />
        </div>

        <div>
          <h2>SmartDesk<span>AI</span></h2>
          <small>SUPPORT WORKSPACE</small>
        </div>
      </div>

      {/* Workspace navigation */}
      <div className="sidebar-section-title">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        {navigation.map(({ label, path, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              `sidebar-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Management */}
      <div className="sidebar-section-title management-title">
        MANAGEMENT
      </div>

      {isAdmin && (
        <NavLink
          to="/user-management"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Users size={18} />
          <span>User Management</span>
        </NavLink>
      )}

      <NavLink
        to="/settings"
        className={({ isActive }) =>
          `sidebar-link ${isActive ? "active" : ""}`
        }
      >
        <Settings size={18} />
        <span>Settings</span>
      </NavLink>

      {/* Sidebar bottom */}
      <div className="sidebar-bottom">

        <div className="sidebar-ai-card">
          <Bot size={21} />

          <strong>AI-powered support</strong>

          <p>
            Get smarter support with your local AI assistant.
          </p>

          <NavLink to="/ai-assistant">
            Explore AI →
          </NavLink>
        </div>

        {/* Logged-in user */}
        <div className="sidebar-user">

          <div className="user-avatar">
            {initials || "U"}
          </div>

          <div className="sidebar-user-info">
            <strong title={fullName}>
              {fullName}
            </strong>

            <small title={role}>
              {role}
            </small>
          </div>

          {/* Logout */}
          <button
            type="button"
            className="sidebar-logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
            title="Logout"
            aria-label="Logout"
          >
            <LogOut size={18} />
          </button>

        </div>
      </div>

    </aside>
  );
}

export default Sidebar;
