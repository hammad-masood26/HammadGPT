import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/axios";
import { AuthShell } from "../components/AuthShell";
import { PasswordField } from "../components/PasswordField";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const { data } = await api.post("/api/auth/login", { email, password });
      login(data.token, data.user);
      navigate("/chat");
    } catch (err: any) {
      setError(err?.response?.data?.error || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome Back!" cardTitle="Log in" description="Sign in to continue your AI conversations">
      <form className="auth-form" onSubmit={onSubmit} aria-describedby={error ? "login-error" : undefined}>
        <label className="auth-field">
          <span>Email address</span>
          <input
            type="email"
            name="email"
            autoComplete="username"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </label>
        <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <p className="auth-error" id="login-error" role="alert">{error}</p>}

        <button className="button" type="submit" disabled={loading} aria-busy={loading}>
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>

      <p className="auth-switch">
        Don’t have an account? <Link to="/signup">Create one</Link>
      </p>
    </AuthShell>
  );
}
