
import { useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  LoaderCircle,
  ShieldCheck,
  Zap,
  Network,
  Laptop,
  Mail,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import PageHeader from "../components/common/PageHeader";
import { analyzeTicket } from "../services/aiService";

const suggestions = [
  {
    icon: Network,
    label: "WiFi connectivity issue",
    prompt: "Unable to connect to the office WiFi network.",
  },
  {
    icon: Laptop,
    label: "Slow laptop",
    prompt: "My laptop is running very slowly and applications take too long to open.",
  },
  {
    icon: Mail,
    label: "Email not working",
    prompt: "Outlook is not synchronizing my emails.",
  },
];

function AIAssistant() {
  const [ticket, setTicket] = useState("");
  const [result, setResult] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAnalyze = async () => {
    if (!ticket.trim() || loading) return;

    setLoading(true);
    setError("");
    setResult("");

    try {
      const response = await analyzeTicket(ticket.trim());

      const analysis =
        response?.analysis ||
        response?.response ||
        response?.result ||
        response?.message;

      setResult(
        typeof analysis === "string"
          ? analysis
          : JSON.stringify(response, null, 2)
      );
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to analyze the ticket. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSuggestion = (prompt) => {
    setTicket(prompt);
    setResult("");
    setError("");
  };

  return (
    <>
      <PageHeader
        eyebrow="INTELLIGENT SUPPORT"
        title="AI Assistant"
        description="Get intelligent insights and troubleshooting recommendations for IT issues."
      />

      <section className="ai-assistant-page">
        {/* AI Hero */}
        <div className="ai-hero">
          <div className="ai-hero-content">
            <div className="ai-brand">
              <div className="ai-brand-icon">
                <Bot size={25} />
                <span className="ai-icon-sparkle">
                  <Sparkles size={13} />
                </span>
              </div>

              <div>
                <span className="ai-brand-name">SmartDesk AI</span>
                <span className="ai-brand-subtitle">
                  Intelligent IT Support Assistant
                </span>
              </div>
            </div>

            <div className="ai-welcome">
              <span className="ai-online-label">
                <span className="ai-online-dot" />
                AI ASSISTANT READY
              </span>

              <h2>Hello! How can I help you today?</h2>

              <p>
                Describe your IT issue in simple words. I'll help identify
                the category, suggest a priority and provide practical
                troubleshooting steps.
              </p>
            </div>

            <div className="ai-benefits">
              <div>
                <Zap size={16} />
                Intelligent analysis
              </div>
              <div>
                <ShieldCheck size={16} />
                Runs locally
              </div>
            </div>
          </div>

          <div className="ai-hero-decoration">
            <div className="ai-orbit ai-orbit-one" />
            <div className="ai-orbit ai-orbit-two" />
            <div className="ai-decoration-center">
              <Bot size={54} />
              <Sparkles size={20} className="ai-decoration-sparkle" />
            </div>
          </div>
        </div>

        {/* Input section */}
        <div className="ai-workspace">
          <div className="ai-workspace-heading">
            <div>
              <h3>Describe your IT issue</h3>
              <p>Provide details so the AI can understand your problem.</p>
            </div>

            <span className="ai-input-label">TICKET ANALYSIS</span>
          </div>

          <div className="ai-input-container">
            <textarea
              value={ticket}
              onChange={(event) => setTicket(event.target.value)}
              placeholder="Example: My office laptop cannot connect to the WiFi network. I have tried restarting it, but the issue still exists..."
              rows={5}
              maxLength={2000}
              disabled={loading}
            />

            <div className="ai-input-footer">
              <span>{ticket.length}/2000 characters</span>

              <button
                type="button"
                className="ai-analyze-btn"
                onClick={handleAnalyze}
                disabled={!ticket.trim() || loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle size={17} className="ai-spinner" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Sparkles size={17} />
                    Analyze ticket
                    <Send size={15} />
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Example prompts */}
          <div className="ai-suggestions">
            <span className="ai-suggestions-title">
              <Sparkles size={14} />
              Try an example
            </span>

            <div className="ai-suggestion-list">
              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    type="button"
                    className="ai-suggestion-btn"
                    key={item.label}
                    onClick={() => handleSuggestion(item.prompt)}
                    disabled={loading}
                  >
                    <Icon size={15} />
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Error */}
          {error && (
            <div className="ai-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {/* AI response */}
          {result && (
            <div className="ai-result">
              <div className="ai-result-header">
                <div className="ai-result-title">
                  <div className="ai-result-icon">
                    <Sparkles size={18} />
                  </div>
                  <div>
                    <h3>AI analysis</h3>
                    <span>Analysis completed</span>
                  </div>
                </div>

                <span className="ai-result-success">
                  <CheckCircle2 size={14} />
                  Completed
                </span>
              </div>

              <div className="ai-result-content">
                {result}
              </div>
            </div>
          )}
        </div>

        {/* AI provider information */}
        <div className="ai-provider-footer">
          <div className="ai-provider-info">
            <div className="ai-provider-icon">
              <ShieldCheck size={18} />
            </div>

            <div>
              <strong>Powered by local Ollama</strong>
              <span>
                AI processing runs on your local machine.
              </span>
            </div>
          </div>

          <span className="ai-local-badge">
            <span />
            LOCAL AI ENGINE
          </span>
        </div>
      </section>
    </>
  );
}

export default AIAssistant;
