
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Users,
  Eye,
  UserCheck,
  UserX,
  RefreshCw,
  LoaderCircle,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import userService from "../../services/userService";
import "../../styles/users.css";

export default function UsersList() {
  const { user } = useAuth();

  const [users, setUsers] = useState([]);
  const [roles, setRoles] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionUserId, setActionUserId] = useState(null);

  const isAdmin = user?.roles?.includes("Admin");

  // Load users and available roles
  const loadData = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const [usersData, rolesData] = await Promise.all([
        userService.getUsers(),
        userService.getRoles(),
      ]);

      setUsers(usersData || []);
      setRoles(rolesData || []);
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) {
      loadData();
    } else {
      setLoading(false);
    }
  }, [isAdmin, loadData]);

  // Update user role
  const handleRoleChange = async (userId, role) => {
    if (!role) return;

    try {
      setActionUserId(userId);
      setError("");

      await userService.updateRole(userId, role);
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to update user role."
      );
    } finally {
      setActionUserId(null);
    }
  };

  // Activate or deactivate user
  const handleStatusChange = async (targetUser) => {
    const action = targetUser.is_active ? "deactivate" : "activate";

    if (
      !window.confirm(
        `Are you sure you want to ${action} ${targetUser.full_name}?`
      )
    ) {
      return;
    }

    try {
      setActionUserId(targetUser.id);
      setError("");

      await userService.updateStatus(
        targetUser.id,
        !targetUser.is_active
      );

      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to update account status."
      );
    } finally {
      setActionUserId(null);
    }
  };

  // Filter users by name, email, or role
  const filteredUsers = users.filter((item) => {
    const query = search.trim().toLowerCase();

    return (
      item.full_name?.toLowerCase().includes(query) ||
      item.email?.toLowerCase().includes(query) ||
      item.roles?.some((role) =>
        role.toLowerCase().includes(query)
      )
    );
  });

  // Access protection
  if (!isAdmin) {
    return (
      <div className="users-page">
        <h2>Access Denied</h2>
        <p>You do not have permission to view users.</p>
      </div>
    );
  }

  return (
    <div className="users-page">
      {/* Page Header */}
      <div className="page-header">
        <div>
          <h1>Users List</h1>
          <p>View and manage SmartDesk AI workspace users.</p>
        </div>

        <Link
          to="/user-management/create"
          className="btn-primary"
        >
          <Users size={17} />
          Create User
        </Link>
      </div>

      {/* Search and Actions Toolbar */}
      <div className="users-toolbar">
        <div className="users-search-box">
          <Search
            size={18}
            className="users-search-icon"
          />

          <input
            type="text"
            className="users-search-input"
            placeholder="Search users by name, email, or role..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              type="button"
              className="users-search-clear"
              onClick={() => setSearch("")}
              title="Clear search"
              aria-label="Clear search"
            >
              ×
            </button>
          )}
        </div>

        <div className="users-toolbar-actions">
          <span className="users-search-count">
            {filteredUsers.length} users found
          </span>

          <button
            type="button"
            className="btn-secondary"
            onClick={loadData}
            disabled={loading}
          >
            <RefreshCw
              size={16}
              className={loading ? "spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="form-message error">
          {error}
        </div>
      )}

      {/* Users Table */}
      <div className="users-table-card">
        {loading ? (
          <div className="users-loading">
            <LoaderCircle size={24} className="spin" />
            <p>Loading users...</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="users-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredUsers.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="empty-state">
                      {search
                        ? "No users match your search."
                        : "No users found."}
                    </td>
                  </tr>
                ) : (
                  filteredUsers.map((item) => (
                    <tr key={item.id}>
                      {/* User Name */}
                      <td>
                        <div className="user-table-name">
                          <div className="user-avatar">
                            {item.full_name
                              ?.charAt(0)
                              ?.toUpperCase() || "U"}
                          </div>

                          <strong>{item.full_name}</strong>
                        </div>
                      </td>

                      {/* Email */}
                      <td>{item.email}</td>

                      {/* Role Management */}
                      <td>
                        <select
                          value={item.roles?.[0] || ""}
                          onChange={(event) =>
                            handleRoleChange(
                              item.id,
                              event.target.value
                            )
                          }
                          disabled={
                            actionUserId === item.id ||
                            !roles.length
                          }
                        >
                          <option value="" disabled>
                            No role
                          </option>

                          {roles.map((role) => (
                            <option
                              key={role.id}
                              value={role.name}
                            >
                              {role.name}
                            </option>
                          ))}
                        </select>
                      </td>

                      {/* Account Status */}
                      <td>
                        <span
                          className={`status-badge ${
                            item.is_active
                              ? "active"
                              : "inactive"
                          }`}
                        >
                          {item.is_active
                            ? "Active"
                            : "Inactive"}
                        </span>
                      </td>

                      {/* User Actions */}
                      <td>
                        <div className="user-actions">
                          <Link
                            to={`/user-management/${item.id}`}
                            className="icon-action"
                            title="View user"
                            aria-label={`View ${item.full_name}`}
                          >
                            <Eye size={17} />
                          </Link>

                          <button
                            type="button"
                            className="icon-action"
                            title={
                              item.is_active
                                ? "Deactivate user"
                                : "Activate user"
                            }
                            aria-label={
                              item.is_active
                                ? `Deactivate ${item.full_name}`
                                : `Activate ${item.full_name}`
                            }
                            onClick={() =>
                              handleStatusChange(item)
                            }
                            disabled={actionUserId === item.id}
                          >
                            {item.is_active ? (
                              <UserX size={17} />
                            ) : (
                              <UserCheck size={17} />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* User Count */}
      {!loading && (
        <p className="users-count">
          Showing {filteredUsers.length} of {users.length} users
        </p>
      )}
    </div>
  );
}
