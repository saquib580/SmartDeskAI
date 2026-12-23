import { useState } from "react";
import { UserPlus, UserRound, Mail, LockKeyhole } from "lucide-react";

import { useAuth } from "../context/AuthContext";
import api from "../services/api";

import "../styles/users.css";

const initialForm = {
  full_name: "",
  email: "",
  password: "",
};

function UserManagement() {
  const { user } = useAuth();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const isAdmin = user?.roles?.includes("Admin");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const handleReset = () => {
    setForm(initialForm);
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const fullName = form.full_name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!fullName || !email || !password) {
      setError("Please complete all required fields.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/auth/register", {
        full_name: fullName,
        email,
        password,
      });

      setSuccess(
        response.data?.message || "User account created successfully."
      );

      setForm(initialForm);
    } catch (err) {
      const status = err.response?.status;
      const detail = err.response?.data?.detail;

      if (status === 409) {
        setError("An account with this email address already exists.");
      } else if (status === 401 || status === 403) {
        setError("You are not authorized to create users.");
      } else if (status === 422) {
        setError(
          Array.isArray(detail)
            ? detail.map((item) => item.msg).join(", ")
            : detail || "Please check the entered information."
        );
      } else if (status === 400) {
        setError(
          typeof detail === "string"
            ? detail
            : "Invalid user information."
        );
      } else {
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to create user. Please try again."
        );
      }
    } finally {
      setLoading(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="user-access-denied">
        <h2>Access Denied</h2>
        <p>Only administrators can access User Management.</p>
      </div>
    );
  }

  return (
    <div className="users-page">

      {/* Page Header */}
      <div className="users-page-header">
        <div>
          <h1>User Management</h1>
          <p>
            Manage user accounts and create new users for SmartDesk AI.
          </p>
        </div>
      </div>

      {/* Create User Card */}
      <div className="user-form-card">

        <div className="user-form-heading">
          <div className="user-form-icon">
            <UserPlus size={22} />
          </div>

          <div>
            <h2>Create New User</h2>
            <p>
              Enter the user's details to create an account.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>

          {/* Full Name */}
          <div className="user-form-group">
            <label htmlFor="full_name">
              Full Name
            </label>

            <div className="user-input-wrapper">
              <UserRound size={18} />

              <input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="Enter full name"
                value={form.full_name}
                onChange={handleChange}
                autoComplete="name"
                maxLength={100}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="user-form-group">
            <label htmlFor="email">
              Email Address
            </label>

            <div className="user-input-wrapper">
              <Mail size={18} />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="Enter email address"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="user-form-group">
            <label htmlFor="password">
              Temporary Password
            </label>

            <div className="user-input-wrapper">
              <LockKeyhole size={18} />

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Minimum 8 characters"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                minLength={8}
                required
              />
            </div>

            <small>
              The initial password should be shared securely with the user.
            </small>
          </div>

          {/* API Messages */}
          {error && (
            <div className="user-alert user-alert-error" role="alert">
              {error}
            </div>
          )}

          {success && (
            <div className="user-alert user-alert-success" role="status">
              {success}
            </div>
          )}

          {/* Actions */}
          <div className="user-form-actions">

            <button
              type="button"
              className="user-reset-btn"
              onClick={handleReset}
              disabled={loading}
            >
              Clear
            </button>

            <button
              type="submit"
              className="user-submit-btn"
              disabled={loading}
            >
              <UserPlus size={17} />

              {loading ? "Creating User..." : "Create User"}
            </button>

          </div>

        </form>
      </div>
    </div>
  );
}

export default UserManagement;