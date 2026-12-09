import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { COURSE_COLORS, statusLabel, statusTone } from "../utils/format.js";

export default function Courses() {
  const [courses, setCourses] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", code: "", targetGrade: 70, color: COURSE_COLORS[0] });
  const [saving, setSaving] = useState(false);

  const load = () =>
    api
      .get("/courses")
      .then((res) => setCourses(res.data))
      .catch((err) => setError(errorMessage(err)));

  useEffect(() => {
    load();
  }, []);

  const add = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      await api.post("/courses", { ...form, targetGrade: Number(form.targetGrade) });
      setForm({ ...form, name: "", code: "" });
      await load();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const input = "w-full rounded-md border border-line px-3 py-2";

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold">Your courses</h1>
      <ErrorBanner message={error} />

      <form onSubmit={add} className="grid gap-3 rounded-lg border border-line bg-white p-5 sm:grid-cols-6">
        <div className="sm:col-span-3">
          <label htmlFor="c-name" className="mb-1 block text-sm font-semibold">Course name</label>
          <input id="c-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={input} placeholder="Organic Chemistry" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-code" className="mb-1 block text-sm font-semibold">Course code</label>
          <input id="c-code" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} className={input} placeholder="CHEM220" />
        </div>
        <div className="sm:col-span-1">
          <label htmlFor="c-target" className="mb-1 block text-sm font-semibold">Target %</label>
          <input id="c-target" type="number" min="0" max="100" value={form.targetGrade} onChange={(e) => setForm({ ...form, targetGrade: e.target.value })} className={input} />
        </div>
        <fieldset className="sm:col-span-4">
          <legend className="mb-1 text-sm font-semibold">Colour</legend>
          <div className="flex gap-2">
            {COURSE_COLORS.map((c) => (
              <button
                type="button"
                key={c}
                onClick={() => setForm({ ...form, color: c })}
                aria-label={`Colour ${c}`}
                aria-pressed={form.color === c}
                className={`h-8 w-8 rounded-full ${form.color === c ? "ring-2 ring-ink ring-offset-2" : ""}`}
                style={{ background: c }}
              />
            ))}
          </div>
        </fieldset>
        <button disabled={saving} className="self-end rounded-md bg-ink py-2 font-semibold text-white disabled:opacity-50 sm:col-span-2">
          {saving ? "Adding..." : "Add course"}
        </button>
      </form>

      {!courses ? (
        <p className="text-ink/60">Loading...</p>
      ) : courses.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-8 text-center text-ink/60">
          No courses yet. Add one above, then open it to enter its assignments and exams.
        </p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {courses.map((c) => (
            <li key={c._id}>
              <Link to={`/courses/${c._id}`} className="block overflow-hidden rounded-lg border border-line bg-white hover:border-ink">
                <div className="h-2" style={{ background: c.color }} />
                <div className="p-4">
                  <p className="font-bold">{c.name}</p>
                  <p className="mb-3 text-sm text-ink/70">{c.code || "No code"}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span>
                      {c.summary.currentGrade !== null ? `${c.summary.currentGrade}% so far` : "Not graded yet"} · target {c.targetGrade}%
                    </span>
                    <span className={`rounded px-2 py-0.5 text-xs font-bold ${statusTone(c.summary.status)}`}>
                      {statusLabel(c.summary.status)}
                    </span>
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
