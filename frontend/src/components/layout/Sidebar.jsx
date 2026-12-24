
import { useState, useEffect } from "react";
import {
  NavLink,
  useNavigate,
  useLocation,
} from "react-router-dom";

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
  ChevronDown,
  UserPlus,
  List,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

const navigation = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Tickets", path: "/tickets", icon: Ticket },
  { label: "Knowledge Base", path: "/knowledge-base", icon: BookOpen },
  { label: "AI Assistant", path: "/ai-assistant", icon: Bot },
  { label: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
];

const userMenuItems = [
  {
    label: "Overview",
    path: "/user-management",
    icon: Users,
    end: true,
  },
  {
    label: "Create User",
    path: "/user-management/create",
    icon: UserPlus,
  },
  {
    label: "Users List",
    path: "/user-management/list",
    icon: List,
  },
  {
    label: "Roles & Permissions",
    path: "/user-management/roles",
    icon: ShieldCheck,
  },
];

function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [loggingOut, setLoggingOut] = useState(false);

  const isUserManagementActive =
    location.pathname.startsWith("/user-management");

  const [usersMenuOpen, setUsersMenuOpen] = useState(
    isUserManagementActive
  );

  useEffect(() => {
    if (isUserManagementActive) {
      setUsersMenuOpen(true);
    }
  }, [isUserManagementActive]);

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

        <div className="brand-content">
          <h2>
            SmartDesk<span>AI</span>
          </h2>
          <small>SUPPORT WORKSPACE</small>
        </div>
      </div>

      {/* Workspace */}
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
            <Icon size={18} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Management */}
      {isAdmin && (
        <>
          <div className="sidebar-section-title management-title">
            MANAGEMENT
          </div>

          <div className="sidebar-user-management">

            <button
              type="button"
              className={`sidebar-link sidebar-menu-toggle ${
                isUserManagementActive ? "active" : ""
              }`}
              onClick={() => {
                if (!usersMenuOpen) {
                  setUsersMenuOpen(true);

                  if (!isUserManagementActive) {
                    navigate("/user-management");
                  }
                } else {
                  setUsersMenuOpen(false);
                }
              }}
              aria-expanded={usersMenuOpen}
            >
              <Users size={18} strokeWidth={1.9} />

              <span>User Management</span>

              <ChevronDown
                size={16}
                className={`sidebar-chevron ${
                  usersMenuOpen ? "expanded" : ""
                }`}
              />
            </button>

            {usersMenuOpen && (
              <div className="sidebar-submenu">
                {userMenuItems.map(({ label, path, icon: Icon, end }) => (
                  <NavLink
                    key={path}
                    to={path}
                    end={end}
                    className={({ isActive }) =>
                      `sidebar-submenu-link ${
                        isActive ? "active" : ""
                      }`
                    }
                  >
                    <Icon size={16} strokeWidth={1.8} />
                    <span>{label}</span>
                  </NavLink>
                ))}
              </div>
            )}

          </div>
        </>
      )}

      {/* Settings */}
      <div className="sidebar-settings">
        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `sidebar-link ${isActive ? "active" : ""}`
          }
        >
          <Settings size={18} strokeWidth={1.9} />
          <span>Settings</span>
        </NavLink>
      </div>

      {/* Bottom section */}
      <div className="sidebar-bottom">

        <div className="sidebar-ai-card">
          <div className="sidebar-ai-icon">
            <Bot size={20} />
          </div>

          <strong>AI-powered support</strong>

          <p>
            Get smarter support with your local AI assistant.
          </p>

          <NavLink to="/ai-assistant">
            Explore AI <span>→</span>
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
