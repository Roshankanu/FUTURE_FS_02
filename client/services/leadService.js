import api from "./api";

// Get all leads with optional filters
export const getLeads = async (params = {}) => {
  const response = await api.get("/leads", { params });
  return response.data;
};

// Get one lead
export const getLeadById = async (id) => {
  const response = await api.get(`/leads/${id}`);
  return response.data;
};

// Create a new lead
export const createLead = async (leadData) => {
  const response = await api.post("/leads", leadData);
  return response.data;
};

// Submit a lead without requiring an account
export const createPublicLead = async (leadData) => {
  const response = await api.post("/leads/public", leadData);
  return response.data;
};

// Update an existing lead
export const updateLead = async (id, leadData) => {
  const response = await api.patch(`/leads/${id}`, leadData);
  return response.data;
};

// Delete a lead
export const deleteLead = async (id) => {
  const response = await api.delete(`/leads/${id}`);
  return response.data;
};

// Add a follow-up note to a lead
export const addLeadNote = async (id, text) => {
  const response = await api.post(`/leads/${id}/notes`, { text });
  return response.data;
};

// Delete a follow-up note from a lead
export const deleteLeadNote = async (id, noteId) => {
  const response = await api.delete(`/leads/${id}/notes/${noteId}`);
  return response.data;
};

// Leads submitted by the logged-in user
export const getMyLeads = async () => {
  const response = await api.get("/leads/my");
  return response.data;
};