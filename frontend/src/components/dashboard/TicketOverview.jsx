
import { useMemo } from "react";

import {
  CircleCheck,
  Clock3,
  CircleAlert,
  Ticket,
} from "lucide-react";

function TicketOverview({ tickets = [] }) {
  const overview = useMemo(() => {
    const total = tickets.length;

    const resolved = tickets.filter(
      (ticket) => ticket.status === "Resolved"
    ).length;

    const inProgress = tickets.filter(
      (ticket) => ticket.status === "In Progress"
    ).length;

    const open = tickets.filter(
      (ticket) => ticket.status === "Open"
    ).length;

    return {
      total,
      resolved,
      inProgress,
      open,
      resolvedPercent: total ? (resolved / total) * 100 : 0,
      progressPercent: total ? (inProgress / total) * 100 : 0,
      openPercent: total ? (open / total) * 100 : 0,
    };
  }, [tickets]);

  const chartStyle = {
    background:
      overview.total === 0
        ? "#eef0f5"
        : `conic-gradient(
            #16a34a 0% ${overview.resolvedPercent}%,
            #f59e0b ${overview.resolvedPercent}% ${
              overview.resolvedPercent + overview.progressPercent
            }%,
            #ef4444 ${
              overview.resolvedPercent + overview.progressPercent
            }% 100%
          )`,
  };

  const stats = [
    {
      label: "Resolved",
      count: overview.resolved,
      percentage: overview.resolvedPercent,
      icon: CircleCheck,
      color: "resolved",
    },
    {
      label: "In Progress",
      count: overview.inProgress,
      percentage: overview.progressPercent,
      icon: Clock3,
      color: "progress",
    },
    {
      label: "Open",
      count: overview.open,
      percentage: overview.openPercent,
      icon: CircleAlert,
      color: "open",
    },
  ];

  return (
    <section className="panel ticket-overview">

      <div className="ticket-overview-header">
        <div>
          <h3>Ticket overview</h3>
          <p>Distribution by current status</p>
        </div>

        <div className="overview-icon">
          <Ticket size={19} />
        </div>
      </div>

      <div className="ticket-overview-content">

        <div className="ticket-donut-wrapper">
          <div className="ticket-donut" style={chartStyle}>

            <div className="ticket-donut-inner">
              <strong>{overview.total}</strong>
              <span>Total tickets</span>
            </div>

          </div>
        </div>

        <div className="ticket-overview-stats">

          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div className="overview-stat-row" key={item.label}>

                <div className="overview-stat-info">

                  <span className={`overview-stat-icon ${item.color}`}>
                    <Icon size={17} />
                  </span>

                  <div>
                    <strong>{item.label}</strong>
                    <span>
                      {Math.round(item.percentage)}% of tickets
                    </span>
                  </div>

                </div>

                <strong className="overview-stat-count">
                  {item.count}
                </strong>

              </div>
            );
          })}

        </div>

      </div>

      <div className="ticket-overview-footer">
        <span>
          <span className="overview-live-dot" />
          Based on accessible ticket records
        </span>
      </div>

    </section>
  );
}

export default TicketOverview;
