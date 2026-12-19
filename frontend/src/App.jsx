import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:8000";

function App() {
  const [backend, setBackend] = useState("Checking...");
  const [database, setDatabase] = useState("Checking...");
  const [ticket, setTicket] = useState("");
  const [analysis, setAnalysis] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    axios.get(`${API_URL}/api/health`)
      .then((response) => {
        setBackend(response.data.message);
      })
      .catch(() => {
        setBackend("Backend connection failed");
      });

    axios.get(`${API_URL}/api/health/db`)
      .then((response) => {
        setDatabase(response.data.message);
      })
      .catch(() => {
        setDatabase("MySQL connection failed");
      });
  }, []);

  const analyzeTicket = async () => {
    if (!ticket.trim()) return;

    setLoading(true);
    setAnalysis("");

    try {
      const response = await axios.post(
        `${API_URL}/api/ai/analyze`,
        { ticket }
      );

      setAnalysis(response.data.analysis);
    } catch (error) {
      setAnalysis(
        error.response?.data?.detail || "AI request failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-5">
      <h1 className="fw-bold">SmartDesk AI</h1>

      <p className="text-secondary">
        Enterprise AI Support Management System
      </p>

      <div className="card p-4 mb-4">
        <h4>System Status</h4>

        <p>Backend: {backend}</p>
        <p>Database: {database}</p>
      </div>

      <div className="card p-4">
        <h4>AI Ticket Analysis</h4>

        <textarea
          className="form-control mb-3"
          rows="4"
          placeholder="Describe your IT support issue..."
          value={ticket}
          onChange={(e) => setTicket(e.target.value)}
        />

        <button
          className="btn btn-primary"
          onClick={analyzeTicket}
          disabled={loading || !ticket.trim()}
        >
          {loading ? "Analyzing..." : "Analyze Ticket"}
        </button>

        {analysis && (
          <div className="alert alert-info mt-4">
            <h5>AI Analysis</h5>
            <pre className="text-wrap mb-0">{analysis}</pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;