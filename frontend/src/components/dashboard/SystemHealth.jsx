
import { Bot, Database, Server } from "lucide-react";

function ServiceItem({ icon: Icon, name, detail, status }) {
  const isOnline = status === "Connected";
  const isConfigured = status === "Configured";

  const statusClass = isOnline
    ? "online"
    : isConfigured
      ? "configured"
      : status === "Checking"
        ? "checking"
        : "offline";

  return (
    <div className="service-item">
      <div className="service-icon">
        <Icon size={18} />
      </div>

      <div className="service-details">
        <strong>{name}</strong>
        <span>{detail}</span>
      </div>

      <span className={`service-status ${statusClass}`}>
        <i />
        {status}
      </span>
    </div>
  );
}

function SystemHealth({ backendStatus, databaseStatus, aiStatus }) {
  return (
    <section className="panel system-panel">
      <div className="panel-header">
        <div>
          <h3>System health</h3>
          <p>Application service status</p>
        </div>
      </div>

      <ServiceItem
        icon={Server}
        name="FastAPI backend"
        detail="API service · Port 8000"
        status={backendStatus}
      />

      <ServiceItem
        icon={Database}
        name="MySQL database"
        detail="Database · Port 3306"
        status={databaseStatus}
      />

      <ServiceItem
        icon={Bot}
        name="Ollama AI"
        detail="Local AI model service"
        status={aiStatus}
      />
    </section>
  );
}

export default SystemHealth;
