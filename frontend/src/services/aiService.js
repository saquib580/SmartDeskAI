
import api from "./api";

const aiService = {
  // Existing ticket analysis
  analyzeTicket: async (ticket) => {
    const response = await api.post(
      "/api/ai/analyze",
      { ticket },
      { timeout: 130000 }
    );
    return response.data;
  },

  // Conversation history
  getConversations: async () => {
    const response = await api.get("/api/ai/conversations");
    return response.data;
  },

  // Create conversation
  createConversation: async (title = "New conversation") => {
    const response = await api.post(
      "/api/ai/conversations",
      { title }
    );
    return response.data;
  },

  // Load conversation and messages
  getConversation: async (id) => {
    const response = await api.get(
      `/api/ai/conversations/${id}`
    );
    return response.data;
  },

  // Send message
  sendMessage: async (id, message) => {
    const response = await api.post(
      `/api/ai/conversations/${id}/messages`,
      { message },
      { timeout: 130000 }
    );
    return response.data;
  },

  // Rename conversation
  renameConversation: async (id, title) => {
    const response = await api.patch(
      `/api/ai/conversations/${id}`,
      { title }
    );
    return response.data;
  },

  // Delete conversation
  deleteConversation: async (id) => {
    return api.delete(`/api/ai/conversations/${id}`);
  },
};

export default aiService;
