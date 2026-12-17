import api from "./api";

// Create a user or admin account (admin needs the invite code)
export const signup = async (payload) => {
  const response = await api.post("/auth/signup", payload);
  return response.data;
};

// Delete the currently signed-in admin account
export const deleteAdminAccount = async () => {
  const response = await api.delete("/auth/me");
  return response.data;
};