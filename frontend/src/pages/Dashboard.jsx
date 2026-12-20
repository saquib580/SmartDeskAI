
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ticket,
  Clock3,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
  Activity,
  TrendingUp,
  Plus,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

import api from "../services/api";
import { useAuth } from "../context/AuthContext";

import StatCard from "../components/common/StatCard";
import RecentTickets from "../components/dashboard/RecentTickets";
import TicketOverview from "../components/dashboard/TicketOverview";
import SystemHealth from "../components/dashboard/SystemHealth";

function Dashboard() {
  const { user } = useAuth();

  // Only Admin users can view system health.
  const canViewSystemHealth = user?.roles?.includes("Admin") ?? false;

  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketError, setTicketError] = useState("");

  const [backendStatus, setBackendStatus] = useState("Checking");
  const [databaseStatus, setDatabaseStatus] = useState("Checking");
  const [aiStatus, setAiStatus] = useState("Configured");

  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      setTicketError("");

      const response = await api.get("/api/tickets");

      setTickets(
        Array.isArray(response.data) ? response.data : []
      );
    } catch (error) {
      console.error("Ticket loading failed:", error);
      setTicketError("Unable to load tickets. Please try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  const checkServices = useCallback(async () => {
    try {
      await api.get("/api/health");
      setBackendStatus("Connected");
    } catch {
      setBackendStatus("Offline");
    }

    try {
      await api.get("/api/health/db");
      setDatabaseStatus("Connected");
    } catch {
      setDatabaseStatus("Offline");
    }
  }, []);

  useEffect(() => {
    fetchTickets();

    // Do not even request system health for non-admin users.
    if (canViewSystemHealth) {
      checkServices();
    }
  }, [fetchTickets, checkServices, canViewSystemHealth]);

  const stats = useMemo(() => {
    const total = tickets.length;
    const open = tickets.filter(
      (ticket) => ticket.status === "Open"
    ).length;
    const inProgress = tickets.filter(
      (ticket) => ticket.status === "In Progress"
    ).length;
    const resolved = tickets.filter(
      (ticket) => ticket.status === "Resolved"
    ).length;

    return [
      {
        title: "Total tickets",
        value: total,
        change: "All accessible tickets",
        icon: Ticket,
        color: "blue",
      },
      {
        title: "Open tickets",
        value: open,
        change: "Awaiting attention",
        icon: AlertCircle,
        color: "orange",
      },
      {
        title: "In progress",
        value: inProgress,
        change: "Currently being handled",
        icon: Clock3,
        color: "purple",
      },
      {
        title: "Resolved tickets",
        value: resolved,
        change: "Successfully resolved",
        icon: CheckCircle2,
        color: "green",
      },
    ];
  }, [tickets]);

  const hour = new Date().getHours();

  const greeting =
    hour < 12
      ? "Good morning"
      : hour < 17
        ? "Good afternoon"
        : "Good evening";

  const firstName =
    user?.full_name?.trim().split(/\s+/)[0] || "there";

  const formattedDate = new Intl.DateTimeFormat("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date());

  return (
    <div className="dashboard-page">

      {/* Welcome section */}
      <section className="dashboard-welcome">
        <div className="welcome-content">
          <div className="dashboard-eyebrow">
            <span className="welcome-eyebrow-dot" />
            SMARTDESK AI WORKSPACE
          </div>

          <h1>
            {greeting}, {firstName}
            <span className="welcome-sparkle">✦</span>
          </h1>

          <p>
            Here's your support workspace at a glance.
            Stay on top of requests and keep your team moving.
          </p>

          <div className="welcome-actions">
            <Link to="/tickets" className="manage-tickets-btn">
              <Ticket size={16} />
              Manage tickets
              <ArrowUpRight size={16} />
            </Link>

            <Link to="/create-ticket" className="welcome-secondary-btn">
              <Plus size={16} />
              Create ticket
            </Link>

          </div>
        </div>

        <div className="welcome-decoration">
          <div className="welcome-decoration-circle circle-one" />
          <div className="welcome-decoration-circle circle-two" />

          <div className="welcome-decoration-icon">
            <Activity size={42} />
          </div>

          <div className="welcome-floating-card">
            <span className="welcome-floating-dot" />
            Workspace active
          </div>
        </div>
      </section>

      {/* Ticket statistics */}
      <section className="dashboard-stats-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-eyebrow">
              OVERVIEW
            </span>
            <h2>Workspace performance</h2>
            <p>
              Monitor your ticket activity and support progress.
            </p>
          </div>

          <div className="dashboard-date">
            <TrendingUp size={16} />
            <span>Live database data</span>
          </div>
        </div>

        <div className="stats-grid dashboard-stats-grid">
          {stats.map((stat) => (
            <StatCard key={stat.title} {...stat} />
          ))}
        </div>
      </section>

      {/* Tickets and overview */}
      <section className="dashboard-grid">
        <div className="dashboard-recent-section">
          <div className="dashboard-section-heading dashboard-subheading">
            <div>
              <span className="dashboard-section-eyebrow">
                ACTIVITY
              </span>
              <h2>Latest support requests</h2>
              <p>Recently created and updated tickets.</p>
            </div>

            <Link to="/tickets" className="view-all-link">
              View all <ArrowUpRight size={16} />
            </Link>
          </div>

          {loading ? (
            <div className="panel dashboard-message">
              <RefreshCw
                className="dashboard-loading-icon"
                size={20}
              />
              <p>Loading your tickets...</p>
            </div>
          ) : ticketError ? (
            <div className="panel dashboard-message dashboard-error">
              <AlertCircle size={22} />
              <p>{ticketError}</p>

              <button
                type="button"
                onClick={fetchTickets}
                className="dashboard-retry-btn"
              >
                Try again
              </button>
            </div>
          ) : (
            <RecentTickets tickets={tickets.slice(0, 5)} />
          )}
        </div>

        <TicketOverview tickets={tickets} />
      </section>

      {/* Admin-only system health */}
      {canViewSystemHealth && (
        <section className="dashboard-bottom-grid">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-eyebrow">
                INFRASTRUCTURE
              </span>
              <h2>System monitoring</h2>
              <p>
                Monitor the health of your application services.
              </p>
            </div>

            <span className="dashboard-date">
              {formattedDate}
            </span>
          </div>

          <SystemHealth
            backendStatus={backendStatus}
            databaseStatus={databaseStatus}
            aiStatus={aiStatus}
          />
        </section>
      )}

    </div>
  );
}

export default Dashboard;
