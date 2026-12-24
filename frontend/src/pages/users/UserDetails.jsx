
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  CheckCircle,
  XCircle,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import "../../styles/users.css";

export default function UserDetails() {
  const { userId } = useParams();
  const { user } = useAuth();

  const [selectedUser, setSelectedUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const isAdmin = user?.roles?.includes("Admin");

  useEffect(() => {
    let isMounted = true;

    const loadUser = async () => {
      try {
        setLoading(true);
        setError("");

        const users = await userService.getUsers();

        const foundUser = users.find(
          (item) => String(item.id) === String(userId)
        );

        if (!isMounted) return;

        if (!foundUser) {
          setError("User not found.");
          return;
        }

        setSelectedUser(foundUser);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.detail ||
              "Unable to load user details."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (isAdmin) {
      loadUser();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [userId, isAdmin]);

  if (!isAdmin) {
    return (
      <div className="users-page">
        <h2>Access Denied</h2>
        <p>You do not have permission to view user details.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="users-page users-loading">
        <LoaderCircle size={24} className="spin" />
        <p>Loading user details...</p>
      </div>
    );
  }

  if (error || !selectedUser) {
    return (
      <div className="users-page">
        <div className="page-header">
          <div>
            <h1>User Details</h1>
            <p>{error || "User not found."}</p>
          </div>
        </div>

        <Link to="/user-management/list" className="back-link">
          <ArrowLeft size={16} />
          Back to Users List
        </Link>
      </div>
    );
  }

  return (
    <div className="users-page">
      <div className="page-header">
        <div>
          <h1>User Details</h1>
          <p>View account information and access permissions.</p>
        </div>

        <Link to="/user-management/list" className="back-link">
          <ArrowLeft size={16} />
          Back to Users List
        </Link>
      </div>

      <div className="user-details-card">
        <div className="user-details-header">
          <div className="user-details-avatar">
            {selectedUser.full_name?.charAt(0)?.toUpperCase()}
          </div>

          <div>
            <h2>{selectedUser.full_name}</h2>
            <p>{selectedUser.email}</p>

            <span
              className={`status-badge ${
                selectedUser.is_active ? "active" : "inactive"
              }`}
            >
              {selectedUser.is_active
                ? "Active Account"
                : "Inactive Account"}
            </span>
          </div>
        </div>

        <div className="user-details-grid">
          <div className="user-detail-item">
            <span className="detail-icon">
              <UserRound size={19} />
            </span>
            <div>
              <small>Full Name</small>
              <strong>{selectedUser.full_name}</strong>
            </div>
          </div>

          <div className="user-detail-item">
            <span className="detail-icon">
              <Mail size={19} />
            </span>
            <div>
              <small>Email Address</small>
              <strong>{selectedUser.email}</strong>
            </div>
          </div>

          <div className="user-detail-item">
            <span className="detail-icon">
              <CalendarDays size={19} />
            </span>
            <div>
              <small>Account Created</small>
              <strong>
                {selectedUser.created_at
                  ? new Date(
                      selectedUser.created_at
                    ).toLocaleDateString()
                  : "Not available"}
              </strong>
            </div>
          </div>

          <div className="user-detail-item">
            <span className="detail-icon">
              {selectedUser.is_active ? (
                <CheckCircle size={19} />
              ) : (
                <XCircle size={19} />
              )}
            </span>
            <div>
              <small>Account Status</small>
              <strong>
                {selectedUser.is_active ? "Active" : "Inactive"}
              </strong>
            </div>
          </div>
        </div>

        <div className="user-permissions-section">
          <h3>
            <ShieldCheck size={20} />
            Assigned Roles
          </h3>

          <div className="permission-list">
            {selectedUser.roles?.length ? (
              selectedUser.roles.map((role) => (
                <span className="permission-tag" key={role}>
                  {role}
                </span>
              ))
            ) : (
              <p>No roles assigned.</p>
            )}
          </div>
        </div>

        <div className="user-permissions-section">
          <h3>
            <ShieldCheck size={20} />
            Permissions
          </h3>

          <div className="permission-list">
            {selectedUser.permissions?.length ? (
              selectedUser.permissions.map((permission) => (
                <span className="permission-tag" key={permission}>
                  {permission}
                </span>
              ))
            ) : (
              <p>No permissions assigned.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
