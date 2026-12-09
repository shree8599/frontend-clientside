import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

export default function Register() {
  const { user, register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (user) return <Navigate to="/" replace />;

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form.name, form.email, form.password);
      navigate("/courses");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const input = "w-full rounded-md border border-line px-3 py-2";

  return (
    <form onSubmit={submit} className="mx-auto max-w-sm space-y-4 rounded-lg border border-line bg-white p-6">
      <h1 className="text-2xl font-extrabold">Create your account</h1>
      <ErrorBanner message={error} />
      <div>
        <label htmlFor="name" className="mb-1 block text-sm font-semibold">Name</label>
        <input id="name" required value={form.name} onChange={set("name")} className={input} />
      </div>
      <div>
        <label htmlFor="email" className="mb-1 block text-sm font-semibold">Email</label>
        <input id="email" type="email" required value={form.email} onChange={set("email")} className={input} />
      </div>
      <div>
        <label htmlFor="password" className="mb-1 block text-sm font-semibold">Password (6+ characters)</label>
        <input id="password" type="password" required minLength={6} value={form.password} onChange={set("password")} className={input} />
      </div>
      <button disabled={loading} className="w-full rounded-md bg-ink py-2 font-semibold text-white disabled:opacity-50">
        {loading ? "Creating account..." : "Create account"}
      </button>
      <p className="text-center text-sm text-ink/70">
        Already registered? <Link to="/login" className="font-semibold underline">Log in</Link>
      </p>
    </form>
  );
}
