
import api from "./api";

export const getDashboardStats = async () => {
  const response = await api.get("/leads/stats");

  return response.data.stats;
};
