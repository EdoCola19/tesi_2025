import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/api/axios";

type User = { id: number; name: string; email: string } | null;

type AuthCtx = {
  user: User;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  bootstrap: () => Promise<void>;
};

const AuthContext = createContext<AuthCtx | null>(null);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User>(null);
  const [loading, setLoading] = useState(true);

  const bootstrap = useCallback(async () => {
    try {
      const { data } = await api.get("/api/user");
      setUser(data);
      localStorage.setItem("auth:bootstrapped", "1");
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    await api.get("/sanctum/csrf-cookie");      // imposta XSRF-TOKEN
    await api.post("/api/login", { email, password });
    await bootstrap();
  }, [bootstrap]);

  const logout = useCallback(async () => {
    try { await api.post("/api/logout"); } catch {}
    setUser(null);
    localStorage.removeItem("auth:bootstrapped");
  }, []);

  useEffect(() => { bootstrap(); }, [bootstrap]);

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, bootstrap }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};
