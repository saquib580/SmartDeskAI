
import { ArrowUpRight, Inbox } from "lucide-react";
import { Link } from "react-router-dom";

import StatusBadge from "../common/StatusBadge";

function RecentTickets({ tickets = [] }) {
  return (
    <section className="panel recent-tickets-panel">

      <div className="panel-header">
        <div>
          <h3>Recent tickets</h3>
          <p>Your latest support requests</p>
        </div>

        <Link to="/tickets" className="view-all-link">
          View all
          <ArrowUpRight size={16} />
        </Link>
      </div>

      <div className="table-responsive">
        <table className="ticket-table dashboard-ticket-table">

          <thead>
            <tr>
              <th>Ticket details</th>
              <th>Requester</th>
              <th>Priority</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {tickets.length > 0 ? (
              tickets.map((ticket) => (
                <tr key={ticket.id}>

                  <td>
                    <div className="dashboard-ticket-info">
                      <span className="dashboard-ticket-id">
                        #{ticket.id}
                      </span>

                      <strong>{ticket.title}</strong>
                    </div>
                  </td>

                  <td>
                    <span className="dashboard-requester">
                      {ticket.requester || "Unknown"}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`priority-badge priority-${(
                        ticket.priority || "medium"
                      ).toLowerCase()}`}
                    >
                      <span className="priority-dot" />
                      {ticket.priority || "Medium"}
                    </span>
                  </td>

                  <td>
                    <StatusBadge status={ticket.status} />
                  </td>

                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="dashboard-empty-cell">
                  <div className="dashboard-empty-state">
                    <Inbox size={30} />
                    <strong>No tickets available</strong>
                    <span>Your accessible tickets will appear here.</span>
                  </div>
                </td>
              </tr>
            )}
          </tbody>

        </table>
      </div>

      <div className="recent-tickets-footer">
        Showing {tickets.length} recent {tickets.length === 1 ? "ticket" : "tickets"}
      </div>

    </section>
  );
}

export default RecentTickets;
