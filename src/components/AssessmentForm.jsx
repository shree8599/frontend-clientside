import { useState } from "react";

const TYPES = ["assignment", "quiz", "midterm", "project", "exam", "other"];
const empty = { title: "", type: "assignment", dueDate: "", weight: "", hoursEstimate: "2" };

export default function AssessmentForm({ onAdd }) {
  const [form, setForm] = useState(empty);
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const ok = await onAdd({
      ...form,
      weight: Number(form.weight),
      hoursEstimate: Number(form.hoursEstimate),
    });
    if (ok) setForm(empty);
    setSaving(false);
  };

  const input = "w-full rounded-md border border-line px-3 py-2";
  const label = "mb-1 block text-sm font-semibold";

  return (
    <form onSubmit={submit} className="grid gap-3 rounded-lg border border-line bg-white p-5 sm:grid-cols-6">
      <h2 className="text-lg font-bold sm:col-span-6">Add an assignment or exam</h2>
      <div className="sm:col-span-4">
        <label htmlFor="a-title" className={label}>Title</label>
        <input id="a-title" required value={form.title} onChange={set("title")} className={input} placeholder="Lab report 3" />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="a-type" className={label}>Type</label>
        <select id="a-type" value={form.type} onChange={set("type")} className={input}>
          {TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="a-due" className={label}>Due date</label>
        <input id="a-due" type="date" required value={form.dueDate} onChange={set("dueDate")} className={input} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="a-weight" className={label}>Worth (% of final grade)</label>
        <input id="a-weight" type="number" min="0" max="100" step="0.5" required value={form.weight} onChange={set("weight")} className={input} />
      </div>
      <div className="sm:col-span-2">
        <label htmlFor="a-hours" className={label}>Hours it will take</label>
        <input id="a-hours" type="number" min="0" step="0.5" value={form.hoursEstimate} onChange={set("hoursEstimate")} className={input} />
      </div>
      <button disabled={saving} className="rounded-md bg-ink py-2 font-semibold text-white disabled:opacity-50 sm:col-span-6">
        {saving ? "Adding..." : "Add to course"}
      </button>
    </form>
  );
}
