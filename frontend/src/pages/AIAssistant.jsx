
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Bot,
  Sparkles,
  Send,
  LoaderCircle,
  ShieldCheck,
  Plus,
  MessageSquare,
  Trash2,
  Pencil,
  RefreshCw,
  Network,
  Laptop,
  Mail,
  Ticket,
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  PanelLeftClose,
  PanelLeftOpen,
  User,
} from "lucide-react";

import PageHeader from "../components/common/PageHeader";
import aiService from "../services/aiService";
import "../styles/ai-assistant.css";

const suggestions = [
  {
    icon: Network,
    label: "WiFi connectivity",
    prompt: "I am unable to connect to the office WiFi network. Can you help me troubleshoot it?",
  },
  {
    icon: Laptop,
    label: "Slow laptop",
    prompt: "My laptop is running very slowly and applications take too long to open.",
  },
  {
    icon: Mail,
    label: "Email not working",
    prompt: "Outlook is not synchronizing my emails. How can I fix this?",
  },
];

const formatDate = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString([], {
    month: "short",
    day: "numeric",
  });
};

const formatTime = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

function AIAssistant() {
  const [activeTab, setActiveTab] = useState("chat");

  const [conversations, setConversations] = useState([]);
  const [activeConversationId, setActiveConversationId] = useState(null);
  const [messages, setMessages] = useState([]);

  const [input, setInput] = useState("");
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loadingConversation, setLoadingConversation] = useState(false);
  const [sending, setSending] = useState(false);

  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const [renamingId, setRenamingId] = useState(null);
  const [renameValue, setRenameValue] = useState("");

  const [ticket, setTicket] = useState("");
  const [ticketResult, setTicketResult] = useState("");
  const [analyzingTicket, setAnalyzingTicket] = useState(false);
  const [ticketError, setTicketError] = useState("");

  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeConversation = conversations.find(
    (item) => item.id === activeConversationId
  );

  const loadConversations = useCallback(async () => {
    try {
      setError("");
      const data = await aiService.getConversations();
      setConversations(Array.isArray(data) ? data : []);
      return Array.isArray(data) ? data : [];
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load conversation history."
      );
      return [];
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, [messages, sending]);

  const openConversation = async (id) => {
    if (loadingConversation || sending) return;

    setActiveConversationId(id);
    setMessages([]);
    setError("");
    setLoadingConversation(true);

    try {
      const data = await aiService.getConversation(id);
      setMessages(Array.isArray(data.messages) ? data.messages : []);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to load this conversation."
      );
    } finally {
      setLoadingConversation(false);
    }
  };

  const handleNewChat = async () => {
    if (sending) return;

    setError("");
    setInput("");
    setMessages([]);
    setActiveConversationId(null);
    setActiveTab("chat");

    try {
      const conversation = await aiService.createConversation();

      setConversations((previous) => [
        conversation,
        ...previous,
      ]);

      setActiveConversationId(conversation.id);
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to create a new conversation."
      );
    }
  };

  const handleSendMessage = async (messageOverride) => {
    const messageText = (messageOverride ?? input).trim();

    if (!messageText || sending || loadingConversation) return;

    setError("");
    setActiveTab("chat");

    let conversationId = activeConversationId;

    try {
      setSending(true);

      if (!conversationId) {
        const conversation = await aiService.createConversation();

        conversationId = conversation.id;
        setActiveConversationId(conversationId);

        setConversations((previous) => [
          conversation,
          ...previous,
        ]);
      }

      setInput("");

      const response = await aiService.sendMessage(
        conversationId,
        messageText
      );

      setMessages((previous) => [
        ...previous,
        response.user_message,
        response.assistant_message,
      ]);

      await loadConversations();

    } catch (err) {
      const message =
        err.response?.data?.detail ||
        "Unable to send your message. Please try again.";

      setError(message);

      // The backend saves the user message before calling Ollama.
      // Reload history after an error to avoid duplicate messages
      // if the user retries.
      if (conversationId) {
        try {
          const latest = await aiService.getConversation(conversationId);
          setMessages(
            Array.isArray(latest.messages) ? latest.messages : []
          );
          await loadConversations();
        } catch {
          // Keep the original error visible.
        }
      }
    } finally {
      setSending(false);
    }
  };

  const handleRename = async (id) => {
    const title = renameValue.trim();

    if (!title) {
      setRenamingId(null);
      return;
    }

    try {
      const updated = await aiService.renameConversation(id, title);

      setConversations((previous) =>
        previous.map((item) =>
          item.id === id ? updated : item
        )
      );

      setRenamingId(null);
      setRenameValue("");
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to rename conversation."
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    try {
      await aiService.deleteConversation(id);

      setConversations((previous) =>
        previous.filter((item) => item.id !== id)
      );

      if (activeConversationId === id) {
        setActiveConversationId(null);
        setMessages([]);
        setInput("");
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete conversation."
      );
    }
  };

  const handleAnalyzeTicket = async () => {
    if (!ticket.trim() || analyzingTicket) return;

    setAnalyzingTicket(true);
    setTicketError("");
    setTicketResult("");

    try {
      const response = await aiService.analyzeTicket(ticket.trim());

      const analysis =
        response?.analysis ||
        response?.response ||
        response?.result ||
        response?.message;

      setTicketResult(
        typeof analysis === "string"
          ? analysis
          : JSON.stringify(response, null, 2)
      );
    } catch (err) {
      setTicketError(
        err.response?.data?.detail ||
        err.message ||
        "Unable to analyze the ticket. Please try again."
      );
    } finally {
      setAnalyzingTicket(false);
    }
  };

  const handleInputKeyDown = (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handleSendMessage();
    }
  };

  const startRename = (conversation) => {
    setRenamingId(conversation.id);
    setRenameValue(conversation.title);
  };

  return (
    <>
      <PageHeader
        eyebrow="INTELLIGENT SUPPORT"
        title="AI Assistant"
        description="Your intelligent IT support companion, powered by local AI."
      />

      <section className="ai-assistant-page">

        {/* Assistant header */}
        <div className="ai-topbar">
          <div className="ai-topbar-brand">
            <div className="ai-topbar-icon">
              <Bot size={23} />
              <Sparkles size={12} className="ai-topbar-sparkle" />
            </div>

            <div>
              <h2>SmartDesk AI</h2>
              <span>Intelligent IT Support Assistant</span>
            </div>
          </div>

          <div className="ai-topbar-actions">
            <span className="ai-engine-status">
              <span className="ai-status-dot" />
              Local AI
            </span>

            <button
              type="button"
              className="ai-sidebar-toggle"
              onClick={() => setSidebarOpen((value) => !value)}
              title={sidebarOpen ? "Hide history" : "Show history"}
              aria-label={sidebarOpen ? "Hide history" : "Show history"}
            >
              {sidebarOpen ? (
                <PanelLeftClose size={18} />
              ) : (
                <PanelLeftOpen size={18} />
              )}
            </button>
          </div>
        </div>

        {/* Main assistant workspace */}
        <div className={`ai-chat-layout ${sidebarOpen ? "" : "sidebar-collapsed"}`}>

          {/* Conversation sidebar */}
          {sidebarOpen && (
            <aside className="ai-chat-sidebar">

              <button
                type="button"
                className="ai-new-chat-btn"
                onClick={handleNewChat}
                disabled={sending}
              >
                <Plus size={18} />
                New conversation
              </button>

              <div className="ai-history-heading">
                <span>RECENT CONVERSATIONS</span>

                <button
                  type="button"
                  onClick={loadConversations}
                  title="Refresh history"
                  disabled={loadingHistory}
                >
                  <RefreshCw
                    size={14}
                    className={loadingHistory ? "ai-spinner" : ""}
                  />
                </button>
              </div>

              <div className="ai-conversation-list">
                {loadingHistory ? (
                  <div className="ai-history-empty">
                    <LoaderCircle size={19} className="ai-spinner" />
                    <span>Loading conversations...</span>
                  </div>
                ) : conversations.length === 0 ? (
                  <div className="ai-history-empty">
                    <MessageSquare size={22} />
                    <span>No conversations yet</span>
                    <small>Start a new conversation to begin.</small>
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={`ai-conversation-item ${
                        activeConversationId === conversation.id
                          ? "active"
                          : ""
                      }`}
                    >
                      {renamingId === conversation.id ? (
                        <input
                          className="ai-rename-input"
                          value={renameValue}
                          autoFocus
                          maxLength={200}
                          onChange={(event) =>
                            setRenameValue(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              handleRename(conversation.id);
                            }

                            if (event.key === "Escape") {
                              setRenamingId(null);
                            }
                          }}
                          onBlur={() => {
                            if (renamingId === conversation.id) {
                              handleRename(conversation.id);
                            }
                          }}
                        />
                      ) : (
                        <button
                          type="button"
                          className="ai-conversation-select"
                          onClick={() =>
                            openConversation(conversation.id)
                          }
                          disabled={sending || loadingConversation}
                        >
                          <MessageSquare size={16} />

                          <span>
                            <strong>{conversation.title}</strong>
                            <small>
                              {formatDate(conversation.updated_at)}
                            </small>
                          </span>
                        </button>
                      )}

                      <div className="ai-conversation-actions">
                        <button
                          type="button"
                          title="Rename"
                          aria-label="Rename conversation"
                          onClick={() => startRename(conversation)}
                          disabled={sending}
                        >
                          <Pencil size={13} />
                        </button>

                        <button
                          type="button"
                          title="Delete"
                          aria-label="Delete conversation"
                          onClick={() => handleDelete(conversation.id)}
                          disabled={sending}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>

              <div className="ai-sidebar-footer">
                <ShieldCheck size={16} />
                <span>Your conversations are private to your account.</span>
              </div>
            </aside>
          )}

          {/* Chat main panel */}
          <main className="ai-chat-main">

            {/* Chat / Ticket analysis tabs */}
            <div className="ai-mode-tabs">
              <button
                type="button"
                className={activeTab === "chat" ? "active" : ""}
                onClick={() => setActiveTab("chat")}
              >
                <MessageSquare size={16} />
                AI Chat
              </button>

              <button
                type="button"
                className={activeTab === "ticket" ? "active" : ""}
                onClick={() => setActiveTab("ticket")}
              >
                <Ticket size={16} />
                Ticket Analysis
              </button>
            </div>

            {activeTab === "chat" ? (
              <>
                {/* Conversation title */}
                <div className="ai-chat-heading">
                  <div>
                    <h3>
                      {activeConversation?.title || "New conversation"}
                    </h3>
                    <p>Ask questions or describe your IT problem.</p>
                  </div>

                  <span className="ai-chat-secure-label">
                    <ShieldCheck size={14} />
                    Secure session
                  </span>
                </div>

                {/* Messages */}
                <div className="ai-messages-area">

                  {loadingConversation ? (
                    <div className="ai-chat-loading">
                      <LoaderCircle size={25} className="ai-spinner" />
                      <span>Loading conversation...</span>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="ai-empty-chat">
                      <div className="ai-empty-icon">
                        <Bot size={34} />
                        <Sparkles size={15} />
                      </div>

                      <span className="ai-welcome-tag">
                        <span className="ai-status-dot" />
                        AI ASSISTANT READY
                      </span>

                      <h2>How can I help you today?</h2>

                      <p>
                        Describe your IT issue or ask me a technical
                        question. I'll guide you through the solution.
                      </p>

                      <div className="ai-prompt-heading">
                        <Sparkles size={14} />
                        Suggested questions
                      </div>

                      <div className="ai-prompt-grid">
                        {suggestions.map((item) => {
                          const Icon = item.icon;

                          return (
                            <button
                              type="button"
                              key={item.label}
                              className="ai-prompt-card"
                              onClick={() =>
                                handleSendMessage(item.prompt)
                              }
                              disabled={sending}
                            >
                              <span className="ai-prompt-icon">
                                <Icon size={18} />
                              </span>

                              <span>
                                <strong>{item.label}</strong>
                                <small>{item.prompt}</small>
                              </span>

                              <ChevronRight size={16} />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ) : (
                    <div className="ai-message-list">
                      {messages.map((message) => (
                        <div
                          key={message.id}
                          className={`ai-message-row ${
                            message.role === "user"
                              ? "user-message"
                              : "assistant-message"
                          }`}
                        >
                          <div className="ai-message-avatar">
                            {message.role === "user" ? (
                              <User size={17} />
                            ) : (
                              <Bot size={18} />
                            )}
                          </div>

                          <div className="ai-message-body">
                            <div className="ai-message-meta">
                              <strong>
                                {message.role === "user"
                                  ? "You"
                                  : "SmartDesk AI"}
                              </strong>

                              <span>
                                {formatTime(message.created_at)}
                              </span>
                            </div>

                            <div className="ai-message-content">
                              {message.content}
                            </div>
                          </div>
                        </div>
                      ))}

                      {sending && (
                        <div className="ai-message-row assistant-message">
                          <div className="ai-message-avatar">
                            <Bot size={18} />
                          </div>

                          <div className="ai-message-body">
                            <div className="ai-message-meta">
                              <strong>SmartDesk AI</strong>
                              <span>Thinking...</span>
                            </div>

                            <div className="ai-typing-indicator">
                              <span />
                              <span />
                              <span />
                            </div>
                          </div>
                        </div>
                      )}

                      <div ref={messagesEndRef} />
                    </div>
                  )}

                </div>

                {/* Error */}
                {error && (
                  <div className="ai-chat-error">
                    <AlertCircle size={17} />
                    <span>{error}</span>
                    <button
                      type="button"
                      onClick={() => setError("")}
                      aria-label="Dismiss error"
                    >
                      ×
                    </button>
                  </div>
                )}

                {/* Composer */}
                <div className="ai-composer-area">
                  <div className="ai-composer">
                    <textarea
                      ref={textareaRef}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={handleInputKeyDown}
                      placeholder="Message SmartDesk AI..."
                      rows={2}
                      maxLength={12000}
                      disabled={sending || loadingConversation}
                    />

                    <button
                      type="button"
                      className="ai-send-btn"
                      onClick={() => handleSendMessage()}
                      disabled={
                        !input.trim() ||
                        sending ||
                        loadingConversation
                      }
                      title="Send message"
                      aria-label="Send message"
                    >
                      {sending ? (
                        <LoaderCircle size={19} className="ai-spinner" />
                      ) : (
                        <Send size={18} />
                      )}
                    </button>
                  </div>

                  <div className="ai-composer-footer">
                    <span>Enter to send · Shift + Enter for a new line</span>
                    <span>{input.length}/12000</span>
                  </div>

                  <p className="ai-disclaimer">
                    AI responses may occasionally be inaccurate.
                    Verify important technical or security instructions.
                  </p>
                </div>
              </>
            ) : (
              /* Ticket analysis mode */
              <div className="ai-ticket-analysis">
                <div className="ai-ticket-heading">
                  <div className="ai-ticket-icon">
                    <Ticket size={23} />
                  </div>

                  <div>
                    <h3>Intelligent ticket analysis</h3>
                    <p>
                      Describe an IT issue to receive an AI-generated
                      analysis and recommendations.
                    </p>
                  </div>
                </div>

                <label htmlFor="ai-ticket-input">
                  Describe your IT issue
                </label>

                <textarea
                  id="ai-ticket-input"
                  value={ticket}
                  onChange={(event) => setTicket(event.target.value)}
                  placeholder="Example: My office laptop cannot connect to WiFi. I have already restarted it, but the issue continues..."
                  rows={6}
                  maxLength={2000}
                  disabled={analyzingTicket}
                />

                <div className="ai-ticket-footer">
                  <span>{ticket.length}/2000 characters</span>

                  <button
                    type="button"
                    className="ai-analyze-btn"
                    onClick={handleAnalyzeTicket}
                    disabled={!ticket.trim() || analyzingTicket}
                  >
                    {analyzingTicket ? (
                      <>
                        <LoaderCircle
                          size={17}
                          className="ai-spinner"
                        />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Sparkles size={17} />
                        Analyze ticket
                      </>
                    )}
                  </button>
                </div>

                {ticketError && (
                  <div className="ai-chat-error">
                    <AlertCircle size={17} />
                    {ticketError}
                  </div>
                )}

                {ticketResult && (
                  <div className="ai-ticket-result">
                    <div className="ai-ticket-result-heading">
                      <div>
                        <CheckCircle2 size={19} />
                        <strong>Analysis completed</strong>
                      </div>
                      <span>AI result</span>
                    </div>

                    <pre>{ticketResult}</pre>
                  </div>
                )}

                {!ticketResult && !ticketError && (
                  <div className="ai-ticket-suggestions">
                    <strong>
                      <Sparkles size={15} />
                      Example issues
                    </strong>

                    {suggestions.map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => setTicket(item.prompt)}
                        disabled={analyzingTicket}
                      >
                        {item.label}
                        <ChevronRight size={15} />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

          </main>
        </div>

        {/* Footer */}
        <div className="ai-provider-footer">
          <div className="ai-provider-info">
            <div className="ai-provider-icon">
              <ShieldCheck size={18} />
            </div>

            <div>
              <strong>Powered by local Ollama</strong>
              <span>AI processing runs through your local AI service.</span>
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
