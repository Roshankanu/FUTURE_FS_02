import { useEffect, useState } from "react";

import api from "../services/api";
import AuthContext from "./auth-context-instance";

export const AuthProvider = ({ children }) => {
  // The logged-in account: { id, name, email, role: "user" | "admin" }
  const [account, setAccount] = useState(null);
  const [loading, setLoading] = useState(true);

  // Verify existing token when application loads
  useEffect(() => {
    const verifyAccount = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setAccount(response.data.user);
      } catch {
        localStorage.removeItem("token");
        setAccount(null);
      } finally {
        setLoading(false);
      }
    };

    verifyAccount();
  }, []);

  // Login as "user" or "admin"
  const login = async (email, password, role = "user") => {
    const response = await api.post("/auth/login", {
      email,
      password,
      role,
    });

    const { token, user } = response.data;

    localStorage.setItem("token", token);
    setAccount(user);

    return user;
  };

  // Logout function
  const logout = () => {
    localStorage.removeItem("token");
    setAccount(null);
  };

  return (
    <AuthContext.Provider
      value={{
        account,
        role: account?.role ?? null,
        // Kept so admin components (Topbar) keep working unchanged
        admin: account?.role === "admin" ? account : null,
        loading,
        login,
        logout,
        isAuthenticated: Boolean(account),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};