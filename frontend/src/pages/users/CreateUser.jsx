
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, UserPlus, User, Mail, LockKeyhole, ShieldCheck } from "lucide-react";

import userService from "../../services/userService";
import "../../styles/users.css";

export default function CreateUser() {
  const navigate = useNavigate();

  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingRoles, setLoadingRoles] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "",
  });

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await userService.getRoles();
        setRoles(data || []);
      } catch (err) {
        setError(
          err.response?.data?.detail || "Unable to load roles."
        );
      } finally {
        setLoadingRoles(false);
      }
    };

    fetchRoles();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.full_name.trim()) {
      setError("Please enter the user's full name.");
      return;
    }

    if (!formData.email.trim()) {
      setError("Please enter an email address.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (!formData.role) {
      setError("Please select a user role.");
      return;
    }

    try {
      setLoading(true);

      await userService.createUser({
        full_name: formData.full_name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: formData.role,
      });

      setSuccess("User created successfully.");

      setTimeout(() => {
        navigate("/user-management/list");
      }, 1000);

    } catch (err) {
      setError(
        err.response?.data?.detail || "Unable to create user."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="users-page create-user-page">

      {/* Header */}
      <div className="create-user-header">
        <div>
          <div className="create-user-breadcrumb">
            Administration <span>/</span> User Management <span>/</span> Create User
          </div>

          <h1>Create New User</h1>

          <p>
            Add a new member to your SmartDesk AI workspace.
          </p>
        </div>

        <button
          type="button"
          className="users-btn users-btn-secondary"
          onClick={() => navigate("/user-management/list")}
        >
          <ArrowLeft size={16} />
          Back to Users
        </button>
      </div>

      {/* Form */}
      <div className="create-user-layout">

        <form className="create-user-form" onSubmit={handleSubmit}>

          <div className="create-user-section-heading">
            <div className="create-user-section-icon">
              <User size={19} />
            </div>

            <div>
              <h2>User Information</h2>
              <p>Enter the account details below.</p>
            </div>
          </div>

          {/* Full Name */}
          <div className="create-user-field">
            <label htmlFor="full_name">
              Full Name <span>*</span>
            </label>

            <div className="create-user-input-wrapper">
              <User size={17} />

              <input
                id="full_name"
                name="full_name"
                type="text"
                placeholder="Enter full name"
                value={formData.full_name}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="create-user-field">
            <label htmlFor="email">
              Email Address <span>*</span>
            </label>

            <div className="create-user-input-wrapper">
              <Mail size={17} />

              <input
                id="email"
                name="email"
                type="email"
                placeholder="name@example.com"
                value={formData.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="create-user-field">
            <label htmlFor="password">
              Temporary Password <span>*</span>
            </label>

            <div className="create-user-input-wrapper">
              <LockKeyhole size={17} />

              <input
                id="password"
                name="password"
                type="password"
                placeholder="Enter temporary password"
                value={formData.password}
                onChange={handleChange}
                minLength={8}
                required
              />
            </div>

            <small>
              Use at least 8 characters.
            </small>
          </div>

          {/* Role */}
          <div className="create-user-field">
            <label htmlFor="role">
              Assign Role <span>*</span>
            </label>

            <div className="create-user-input-wrapper">
              <ShieldCheck size={17} />

              <select
                id="role"
                name="role"
                value={formData.role}
                onChange={handleChange}
                disabled={loadingRoles}
                required
              >
                <option value="">
                  {loadingRoles ? "Loading roles..." : "Select user role"}
                </option>

                {roles.map((role) => (
                  <option key={role.id} value={role.name}>
                    {role.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Messages */}
          {error && (
            <div className="create-user-error">
              {error}
            </div>
          )}

          {success && (
            <div className="create-user-success">
              {success}
            </div>
          )}

          {/* Actions */}
          <div className="create-user-actions">
            <button
              type="button"
              className="users-btn users-btn-secondary"
              onClick={() => navigate("/user-management")}
              disabled={loading}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="users-btn"
              disabled={loading || loadingRoles}
            >
              <UserPlus size={16} />
              {loading ? "Creating User..." : "Create User"}
            </button>
          </div>

        </form>

        {/* Information Panel */}
        <aside className="create-user-info">
          <div className="create-user-info-icon">
            <ShieldCheck size={22} />
          </div>

          <h3>Role-based Access Control</h3>

          <p>
            Each user receives access based on their assigned role.
            Choose the appropriate role to control what the user
            can access within SmartDesk AI.
          </p>

          <div className="create-user-role-info">
            <strong>Administrator</strong>
            <span>Manage users, tickets, and system settings.</span>
          </div>

          <div className="create-user-role-info">
            <strong>Support Agent</strong>
            <span>Manage and respond to support tickets.</span>
          </div>

          <div className="create-user-role-info">
            <strong>Employee</strong>
            <span>Create and track personal support tickets.</span>
          </div>
        </aside>

      </div>
    </div>
  );
}
