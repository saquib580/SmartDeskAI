
import { useNavigate } from "react-router-dom";
import {
  Users,
  UserPlus,
  ShieldCheck,
  ArrowRight,
  UserCog,
  Settings2,
} from "lucide-react";

import "../../styles/users.css";

export default function UserManagement() {
  const navigate = useNavigate();

  const managementItems = [
    {
      title: "Create New User",
      description:
        "Add employees and support agents to your SmartDesk workspace.",
      icon: UserPlus,
      action: "Create User",
      path: "/user-management/create",
      iconClass: "user-management-blue",
    },
    {
      title: "Manage Users",
      description:
        "View user accounts, update roles, and manage account status.",
      icon: Users,
      action: "View Users",
      path: "/user-management/list",
      iconClass: "user-management-purple",
    },
    {
      title: "Roles & Permissions",
      description:
        "Review available roles and manage access across the platform.",
      icon: ShieldCheck,
      action: "View Roles",
      path: "/user-management/roles",
      iconClass: "user-management-green",
    },
  ];

  return (
    <div className="users-page user-management-home">

      {/* Page Heading */}
      <div className="user-management-heading">
        <div>
          <div className="user-management-breadcrumb">
            Administration <span>/</span> User Management
          </div>

          <h1>User Management</h1>

          <p>
            Manage workspace users, access roles, and account permissions.
          </p>
        </div>

        <button
          className="users-btn"
          onClick={() => navigate("/user-management/create")}
        >
          <UserPlus size={17} />
          Add New User
        </button>
      </div>

      {/* Management Cards */}
      <div className="user-management-grid">
        {managementItems.map((item) => {
          const Icon = item.icon;

          return (
            <div className="user-management-card" key={item.title}>
              <div className={`user-management-icon ${item.iconClass}`}>
                <Icon size={23} strokeWidth={1.8} />
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

              <button
                className="user-management-link"
                onClick={() => navigate(item.path)}
              >
                {item.action}
                <ArrowRight size={16} />
              </button>
            </div>
          );
        })}
      </div>

      {/* Information Section */}
      <div className="user-management-info">
        <div className="user-management-info-icon">
          <UserCog size={21} />
        </div>

        <div>
          <h3>Access Control & Administration</h3>
          <p>
            User access is controlled through roles and permissions.
            Only authorized administrators can manage user accounts
            and access settings.
          </p>
        </div>
      </div>

    </div>
  );
}
