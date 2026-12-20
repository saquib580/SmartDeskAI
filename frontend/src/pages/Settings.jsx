
import PageHeader from "../components/common/PageHeader";

function Settings() {
  return (
    <>
      <PageHeader
        eyebrow="CONFIGURATION"
        title="Settings"
        description="Manage your SmartDesk AI workspace configuration."
      />

      <section className="panel settings-card">
        <h3>Application information</h3>

        <div className="settings-row">
          <span>Application</span>
          <strong>SmartDesk AI</strong>
        </div>

        <div className="settings-row">
          <span>Frontend</span>
          <strong>React + Vite</strong>
        </div>

        <div className="settings-row">
          <span>Backend</span>
          <strong>Python + FastAPI</strong>
        </div>

        <div className="settings-row">
          <span>Database</span>
          <strong>MySQL 8.4</strong>
        </div>

        <div className="settings-row">
          <span>AI engine</span>
          <strong>Ollama</strong>
        </div>
      </section>
    </>
  );
}

export default Settings;
