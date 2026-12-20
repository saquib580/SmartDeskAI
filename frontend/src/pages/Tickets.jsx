
import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Plus, Ticket, RefreshCw } from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import Button from "../components/common/Button";
import StatusBadge from "../components/common/StatusBadge";
import api from "../services/api";
import { Link } from "react-router-dom";

const filters = ["All", "Open", "In Progress", "Resolved"];

function formatDate(dateValue) {
  if (!dateValue) return "—";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function Tickets() {
  const [tickets, setTickets] = useState([]);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch real tickets from FastAPI.
  const fetchTickets = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/api/tickets");

      setTickets(Array.isArray(response.data) ? response.data : []);
    } catch (err) {
      console.error("Failed to fetch tickets:", err);

      setError(
        err.response?.data?.detail ||
        "Unable to load tickets. Please check the backend connection."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTickets();
  }, [fetchTickets]);

  // Calculate filter counts from actual database records.
  const statusCounts = useMemo(() => {
    return {
      All: tickets.length,
      Open: tickets.filter((ticket) => ticket.status === "Open").length,
      "In Progress": tickets.filter(
        (ticket) => ticket.status === "In Progress"
      ).length,
      Resolved: tickets.filter(
        (ticket) => ticket.status === "Resolved"
      ).length,
    };
  }, [tickets]);

  // Apply search and status filters.
  const filteredTickets = useMemo(() => {
    return tickets.filter((ticket) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        ticket.id,
        ticket.title,
        ticket.requester,
        ticket.category,
      ]
        .join(" ")
        .toLowerCase()
        .includes(searchText);

      const matchesStatus =
        status === "All" || ticket.status === status;

      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, status]);

  return (
    <>
      <PageHeader
        eyebrow="SUPPORT MANAGEMENT"
        title="Tickets"
        description="View and manage your support requests."
        action={
          <Link
            to="/create-ticket"
            className="create-ticket-header-btn"
          >
            <Plus size={17} />
            Create ticket
          </Link>
        }
      />

      <section className="panel tickets-panel">
        <div className="tickets-toolbar">
          <div className="ticket-filter-tabs">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                className={`ticket-filter ${
                  status === filter ? "active" : ""
                }`}
                onClick={() => setStatus(filter)}
              >
                {filter}
                <span>{statusCounts[filter]}</span>
              </button>
            ))}
          </div>

          <div className="ticket-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search tickets..."
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              aria-label="Search tickets"
            />
          </div>
        </div>

        <div className="table-responsive">
          <table className="ticket-table">
            <thead>
              <tr>
                <th>Ticket</th>
                <th>Requester</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    Loading tickets...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    {error}
                    <button
                      type="button"
                      onClick={fetchTickets}
                      style={{ marginLeft: "12px" }}
                    >
                      <RefreshCw size={14} /> Retry
                    </button>
                  </td>
                </tr>
              )}

              {!loading &&
                !error &&
                filteredTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <div className="ticket-title-cell">
                        <strong className="ticket-id">
                          #{ticket.id}
                        </strong>
                        <span className="ticket-title">
                          {ticket.title}
                        </span>
                      </div>
                    </td>

                    <td>
                      <span className="requester-name">
                        {ticket.requester}
                      </span>
                    </td>

                    <td>
                      <span className="category-label">
                        {ticket.category}
                      </span>
                    </td>

                    <td>
                      <span
                        className={`priority-badge priority-${(
                          ticket.priority || "medium"
                        ).toLowerCase()}`}
                      >
                        <span className="priority-dot" />
                        {ticket.priority}
                      </span>
                    </td>

                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>

                    <td className="ticket-date">
                      {formatDate(ticket.created_at)}
                    </td>
                  </tr>
                ))}

              {!loading && !error && filteredTickets.length === 0 && (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No tickets found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="tickets-footer">
          <span>
            <Ticket size={15} />
            Showing {filteredTickets.length} of {tickets.length} tickets
          </span>

          <span>{status} tickets</span>
        </div>
      </section>
    </>
  );
}

export default Tickets;
