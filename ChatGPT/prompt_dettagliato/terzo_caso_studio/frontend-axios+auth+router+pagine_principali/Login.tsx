import React, { useState } from "react";
import { useAuth } from "@/auth/AuthProvider";
import { useNavigate } from "react-router-dom";

const Login: React.FC = () => {
  const { login } = useAuth();
  const nav = useNavigate();
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("Password!123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      nav("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Errore di autenticazione");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="container">
      <h2>Login</h2>
      {error && <div className="error">{error}</div>}
      <form onSubmit={onSubmit}>
        <label>Email
          <input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} />
        </label>
        <label>Password
          <input type="password" required minLength={8} value={password} onChange={(e)=>setPassword(e.target.value)} />
        </label>
        <button disabled={loading}>{loading ? "Accesso..." : "Accedi"}</button>
      </form>
    </main>
  );
};
export default Login;
