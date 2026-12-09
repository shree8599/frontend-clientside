import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full rounded-md border border-line px-3 py-2";

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-lg border border-line bg-white p-6">
      <h1 className="text-2xl font-extrabold">Log in</h1>
      <ErrorBanner message={error} />
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
        <input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password</label>
        <input id="password" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className={input} />
      </div>
      <button disabled={loading} className="w-full rounded-md bg-ink py-2 font-semibold text-white disabled:opacity-50">
        {loading ? "Logging in..." : "Log in"}
      </button>
      <p className="text-center text-sm text-ink/70">
        New here? <Link to="/register" className="font-semibold underline">Create an account</Link>
      </p>
      <p className="rounded-md bg-paper p-3 text-xs text-ink/70">
        Ran <code>npm run seed</code>? Use demo@semester.dev / demo1234
      </p>
    </form>
  );
}
