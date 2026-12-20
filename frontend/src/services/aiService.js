import api from "./api";

export const analyzeTicket = async (ticket) => {
  const response = await api.post(
    "/api/ai/analyze",
    { ticket },
    { timeout: 130000 }
  );

  return response.data;
};