
import { useEffect, useMemo, useState } from "react";
import {
  Ticket,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import StatCard from "../components/common/StatCard";
import api from "../services/api";

function Analytics() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const fetchTickets = async () => {
      try {
        const response = await api.get("/api/tickets");

        if (active) {
          setTickets(
            Array.isArray(response.data) ? response.data : []
          );
        }
      } catch (err) {
        console.error("Analytics loading failed:", err);

        if (active) {
          setError("Unable to load analytics data.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchTickets();

    return () => {
      active = false;
    };
  }, []);

  const statistics = useMemo(() => {
    const total = tickets.length;

    const resolved = tickets.filter(
      (ticket) => ticket.status === "Resolved"
    ).length;

    const open = tickets.filter(
      (ticket) => ticket.status === "Open"
    ).length;

    const categories = new Set(
      tickets.map((ticket) => ticket.category)
    ).size;

    return [
      {
        title: "Total tickets",
        value: total,
        change: "All support requests",
        icon: Ticket,
        color: "blue",
      },
      {
        title: "Resolved",
        value: resolved,
        change: "Successfully resolved",
        icon: CheckCircle2,
        color: "green",
      },
      {
        title: "Open",
        value: open,
        change: "Awaiting action",
        icon: Clock3,
        color: "orange",
      },
      {
        title: "Categories",
        value: categories,
        change: "Unique ticket categories",
        icon: Users,
        color: "purple",
      },
    ];
  }, [tickets]);

  return (
    <>
      <PageHeader
        eyebrow="PERFORMANCE INSIGHTS"
        title="Analytics"
        description="Monitor support activity and service performance."
      />

      {loading ? (
        <section className="panel">
          <p>Loading analytics...</p>
        </section>
      ) : error ? (
        <section className="panel">
          <p>{error}</p>
        </section>
      ) : (
        <>
          <section className="stats-grid">
            {statistics.map((item) => (
              <StatCard key={item.title} {...item} />
            ))}
          </section>

          <section className="panel analytics-placeholder">
            <h3>Ticket performance</h3>
            <p>
              Live ticket statistics are now connected to your
              MySQL database. Detailed charts will be added next.
            </p>
          </section>
        </>
      )}
    </>
  );
}

export default Analytics;
