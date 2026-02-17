/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState, useEffect } from "react";
import api from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [workspace, setWorkspace] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetchUser();
    } else {
      setLoading(false);
    }
  }, []);

  async function fetchUser() {
    try {
      const { data } = await api.get("/me");
      setUser(data.user);
      if (data.user.workspaces?.length > 0) {
        const savedId = localStorage.getItem("workspace_id");
        const ws = data.user.workspaces.find((w) => w.id == savedId) || data.user.workspaces[0];
        setWorkspace(ws);
        localStorage.setItem("workspace_id", ws.id);
      }
    } catch {
      localStorage.removeItem("token");
    } finally {
      setLoading(false);
    }
  }

  async function login(email, password) {
    const { data } = await api.post("/login", { email, password });
    localStorage.setItem("token", data.token);
    setUser(data.user);
    if (data.user.workspaces?.length > 0) {
      setWorkspace(data.user.workspaces[0]);
      localStorage.setItem("workspace_id", data.user.workspaces[0].id);
    }
    return data;
  }

  async function register(formData) {
    const { data } = await api.post("/register", formData);
    localStorage.setItem("token", data.token);
    setUser(data.user);
    setWorkspace(data.workspace);
    localStorage.setItem("workspace_id", data.workspace.id);
    return data;
  }

  async function logout() {
    try {
      await api.post("/logout");
    } catch {
      console.log('esmer');
      
    }
    localStorage.removeItem("token");
    localStorage.removeItem("workspace_id");
    setUser(null);
    setWorkspace(null);
  }

  function switchWorkspace(ws) {
    setWorkspace(ws);
    localStorage.setItem("workspace_id", ws.id);
  }

  return (
    <AuthContext.Provider value={{ user, workspace, loading, login, register, logout, switchWorkspace }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
}
