
import { useState } from "react";
import {
  ArrowLeft,
  Send,
  Ticket,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import "../styles/tickets.css";

function CreateTicket() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const requesterName =
    user?.full_name || user?.name || "";

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    requester: requesterName,
    category: "",
    priority: "Medium",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle form input changes.
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Validate and submit ticket.
  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.requester.trim() ||
      !formData.category ||
      !formData.priority
    ) {
      setError("Please complete all required fields.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/api/tickets", {
        title: formData.title.trim(),
        description: formData.description.trim(),
        requester: formData.requester.trim(),
        category: formData.category,
        priority: formData.priority,
      });

      // Redirect after successful creation.
      navigate("/tickets", {
        replace: true,
        state: {
          ticketCreated: true,
          ticketId: response.data.id,
        },
      });

    } catch (err) {
      console.error("Ticket creation failed:", err);

      const detail = err.response?.data?.detail;

      if (Array.isArray(detail)) {
        setError(
          detail.map((item) => item.msg).join(", ")
        );
      } else {
        setError(
          typeof detail === "string"
            ? detail
            : "Unable to create ticket. Please try again."
        );
      }

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-ticket-page">

      {/* Breadcrumb */}
      <div className="create-ticket-breadcrumb">
        <Link to="/tickets">
          <ArrowLeft size={16} />
          Back to tickets
        </Link>
      </div>

      {/* Page heading */}
      <div className="create-ticket-heading">

        <div className="create-ticket-heading-icon">
          <Ticket size={25} />
        </div>

        <div>
          <span className="dashboard-section-eyebrow">
            SUPPORT WORKSPACE
          </span>

          <h1>Create a support ticket</h1>

          <p>
            Submit your issue and our support team will help you.
          </p>
        </div>

      </div>

      {/* Main content */}
      <div className="create-ticket-layout">

        {/* Ticket form */}
        <form
          className="panel create-ticket-form"
          onSubmit={handleSubmit}
        >

          <div className="create-ticket-form-header">
            <div>
              <h2>Ticket information</h2>

              <p>
                Provide details about the issue you are experiencing.
              </p>
            </div>

            <span className="required-note">
              * Required fields
            </span>
          </div>

          {/* Error message */}
          {error && (
            <div className="create-ticket-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* Ticket title */}
          <div className="create-ticket-field">
            <label htmlFor="title">
              Ticket title <span>*</span>
            </label>

            <input
              id="title"
              name="title"
              type="text"
              placeholder="e.g. Unable to access company email"
              value={formData.title}
              onChange={handleChange}
              maxLength={150}
              required
            />

            <small>
              Keep your title short and descriptive.
            </small>
          </div>

          {/* Description */}
          <div className="create-ticket-field">
            <label htmlFor="description">
              Description <span>*</span>
            </label>

            <textarea
              id="description"
              name="description"
              rows={6}
              placeholder="Explain what happened, what you were trying to do, and any error messages you received..."
              value={formData.description}
              onChange={handleChange}
              required
            />

            <small>
              Include enough information to help us understand the issue.
            </small>
          </div>

          {/* Requester */}
          <div className="create-ticket-field">
            <label htmlFor="requester">
              Requester <span>*</span>
            </label>

            <input
              id="requester"
              name="requester"
              type="text"
              placeholder="Logged-in user"
              value={formData.requester}
              readOnly
              required
            />

            <small>
              Automatically populated from your logged-in account.
            </small>
          </div>

          {/* Category and priority */}
          <div className="create-ticket-form-row">

            <div className="create-ticket-field">
              <label htmlFor="category">
                Category <span>*</span>
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option value="">
                  Select category
                </option>

                <option value="Technical Support">
                  Technical Support
                </option>

                <option value="Account Access">
                  Account Access
                </option>

                <option value="Hardware">
                  Hardware
                </option>

                <option value="Software">
                  Software
                </option>

                <option value="Network">
                  Network
                </option>

                <option value="Other">
                  Other
                </option>
              </select>
            </div>

            <div className="create-ticket-field">
              <label htmlFor="priority">
                Priority <span>*</span>
              </label>

              <select
                id="priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>

          </div>

          {/* Form actions */}
          <div className="create-ticket-form-footer">

            <Link
              to="/tickets"
              className="create-ticket-cancel"
            >
              Cancel
            </Link>

            <button
              type="submit"
              className="create-ticket-submit"
              disabled={loading}
            >
              {loading ? (
                "Submitting..."
              ) : (
                <>
                  <Send size={16} />
                  Submit ticket
                </>
              )}
            </button>

          </div>

        </form>

        {/* Right sidebar */}
        <aside className="create-ticket-sidebar">

          {/* Helpful tips */}
          <div className="panel create-ticket-help">

            <div className="create-ticket-help-icon">
              <CheckCircle2 size={22} />
            </div>

            <h3>Before submitting</h3>

            <p>
              Help our support team resolve your issue faster.
            </p>

            <ul>
              <li>Use a clear and descriptive title.</li>
              <li>Explain the issue step by step.</li>
              <li>Choose the correct category.</li>
              <li>Select a priority based on urgency.</li>
            </ul>

          </div>

          {/* Priority guide */}
          <div className="create-ticket-priority-info">

            <h3>Priority guide</h3>

            <div>
              <span className="priority-dot low" />
              <p>
                <strong>Low</strong> – Minor inconvenience.
              </p>
            </div>

            <div>
              <span className="priority-dot medium" />
              <p>
                <strong>Medium</strong> – Normal issue.
              </p>
            </div>

            <div>
              <span className="priority-dot high" />
              <p>
                <strong>High</strong> – Important work affected.
              </p>
            </div>

            <div>
              <span className="priority-dot critical" />
              <p>
                <strong>Critical</strong> – Urgent business disruption.
              </p>
            </div>

          </div>

        </aside>

      </div>
    </div>
  );
}

export default CreateTicket;
