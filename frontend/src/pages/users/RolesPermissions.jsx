
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ShieldCheck,
  ArrowLeft,
  LoaderCircle,
  Users,
  LockKeyhole,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import "../../styles/users.css";

export default function RolesPermissions() {
  const { user } = useAuth();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.roles?.includes("Admin");

  useEffect(() => {
    let isMounted = true;

    const loadRoles = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await userService.getRoles();

        if (isMounted) {
          setRoles(data || []);
        }
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail || "Unable to load roles."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (isAdmin) {
      loadRoles();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <div className="users-page">
        <h2>Access Denied</h2>
        <p>
          You do not have permission to view roles and permissions.
        </p>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h1>Roles & Permissions</h1>
          <p>
            Review roles configured in your SmartDesk AI workspace.
          </p>
        </div>

        <Link to="/user-management" className="back-link">
          <ArrowLeft size={16} />
          Back to User Management
        </Link>
      </div>

      {error && <div className="form-message error">{error}</div>}

      {loading ? (
        <div className="users-loading">
          <LoaderCircle size={24} className="spin" />
          <p>Loading roles...</p>
        </div>
      ) : (
        <div className="roles-grid">
          {roles.length === 0 ? (
            <div className="users-table-card">
              <p>No roles found.</p>
            </div>
          ) : (
            roles.map((role) => (
              <div className="role-card" key={role.id}>
                <div className="role-card-header">
                  <div className="user-management-card-icon">
                    <ShieldCheck size={23} />
                  </div>

                  <span className="role-id">
                    Role #{role.id}
                  </span>
                </div>

                <h3>{role.name}</h3>

                <p>
                  {role.description || "No description available."}
                </p>

                <div className="role-card-footer">
                  <span>
                    <LockKeyhole size={15} />
                    System Role
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      <div className="roles-information">
        <div className="roles-information-icon">
          <Users size={20} />
        </div>

        <div>
          <h3>Role-based access control</h3>
          <p>
            SmartDesk AI uses role-based access control (RBAC)
            to determine which features and resources users can
            access. Actual permission enforcement happens on
            the FastAPI backend.
          </p>
        </div>
      </div>
    </div>
  );
}
