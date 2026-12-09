import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";

const RATINGS = [
  { label: "Again", quality: 1, hint: "Forgot it", style: "border-rose-300 hover:bg-rose-50" },
  { label: "Hard", quality: 3, hint: "Barely", style: "border-amber-300 hover:bg-amber-50" },
  { label: "Good", quality: 4, hint: "Got it", style: "border-sky-300 hover:bg-sky-50" },
  { label: "Easy", quality: 5, hint: "No effort", style: "border-emerald-300 hover:bg-emerald-50" },
];

function Review({ courseId }) {
  const [queue, setQueue] = useState(null);
  const [reviewed, setReviewed] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    setQueue(null);
    setReviewed(0);
    setShowAnswer(false);
    api
      .get("/cards/due", { params: courseId ? { course: courseId } : {} })
      .then((res) => setQueue(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [courseId]);

  useEffect(load, [load]);

  const rate = async (quality) => {
    const card = queue[0];
    try {
      await api.post(`/cards/${card._id}/review`, { quality });
      setQueue((q) => q.slice(1));
      setReviewed((n) => n + 1);
      setShowAnswer(false);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!queue) return error ? <ErrorBanner message={error} /> : <p className="text-ink/60">Loading cards...</p>;

  if (queue.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line p-10 text-center">
        <p className="text-xl font-bold">{reviewed > 0 ? `Done. You reviewed ${reviewed} cards.` : "Nothing due right now."}</p>
        <p className="mt-1 text-ink/70">
          {reviewed > 0
            ? "Each card will come back right before you'd forget it."
            : "Add cards from your notes in the Manage tab, or come back later."}
        </p>
      </div>
    );
  }

  const card = queue[0];

  return (
    <div className="space-y-4">
      <ErrorBanner message={error} />
      <p className="text-sm text-ink/70">{queue.length} left in this session</p>

      <div className="rounded-lg border border-line bg-white p-8">
        <p className="mb-2 text-sm font-semibold text-ink/60">Question</p>
        <p className="text-xl font-bold">{card.front}</p>

        {showAnswer && (
          <div className="mt-6 border-t border-line pt-6">
            <p className="mb-2 text-sm font-semibold text-ink/60">Answer</p>
            <p className="whitespace-pre-wrap text-lg">{card.back}</p>
          </div>
        )}
      </div>

      {!showAnswer ? (
        <button onClick={() => setShowAnswer(true)} className="w-full rounded-md bg-ink py-3 font-semibold text-white">
          Show answer
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {RATINGS.map((r) => (
            <button key={r.label} onClick={() => rate(r.quality)} className={`rounded-md border bg-white py-3 ${r.style}`}>
              <span className="block font-bold">{r.label}</span>
              <span className="block text-xs text-ink/60">{r.hint}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Manage({ courses, courseId }) {
  const [cards, setCards] = useState(null);
  const [form, setForm] = useState({ course: courseId || courses[0]._id, front: "", back: "" });
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .get("/cards", { params: courseId ? { course: courseId } : {} })
      .then((res) => setCards(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, [courseId]);

  useEffect(load, [load]);
  useEffect(() => {
    if (courseId) setForm((f) => ({ ...f, course: courseId }));
  }, [courseId]);

  const add = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await api.post("/cards", form);
      setForm({ ...form, front: "", back: "" });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const remove = async (id) => {
    try {
      await api.delete(`/cards/${id}`);
      setCards((c) => c.filter((x) => x._id !== id));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const courseOf = (id) => courses.find((c) => c._id === id);
  const input = "w-full rounded-md border border-line px-3 py-2";

  return (
    <div className="space-y-6">
      <ErrorBanner message={error} />
      <form onSubmit={add} className="space-y-3 rounded-lg border border-line bg-white p-5">
        <h2 className="text-lg font-bold">Add a card</h2>
        <select value={form.course} onChange={(e) => setForm({ ...form, course: e.target.value })} aria-label="Course" className={input}>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
        <input required value={form.front} onChange={(e) => setForm({ ...form, front: e.target.value })} placeholder="Question or term" aria-label="Question" className={input} />
        <textarea required rows={3} value={form.back} onChange={(e) => setForm({ ...form, back: e.target.value })} placeholder="Answer or definition" aria-label="Answer" className={input} />
        <button className="rounded-md bg-ink px-4 py-2 font-semibold text-white">Add card</button>
      </form>

      {!cards ? (
        <p className="text-ink/60">Loading...</p>
      ) : cards.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink/60">No cards yet.</p>
      ) : (
        <ul className="space-y-2">
          {cards.map((c) => (
            <li key={c._id} className="flex items-start gap-3 rounded-lg border border-line bg-white p-4">
              <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: courseOf(c.course)?.color }} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.front}</p>
                <p className="text-sm text-ink/70">{c.back}</p>
                <p className="mt-1 text-xs text-ink/50">
                  {c.repetitions === 0 ? "New" : `Next review in ${Math.max(0, Math.ceil((new Date(c.dueDate) - Date.now()) / 86400000))} days`}
                </p>
              </div>
              <button onClick={() => remove(c._id)} className="rounded px-2 py-1 text-sm text-rose-700 hover:bg-rose-50">
                Delete
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Flashcards() {
  const [courses, setCourses] = useState(null);
  const [courseId, setCourseId] = useState("");
  const [tab, setTab] = useState("review");

  useEffect(() => {
    api.get("/courses").then((res) => setCourses(res.data));
  }, []);

  if (!courses) return <p className="text-ink/60">Loading...</p>;

  if (courses.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line p-10 text-center">
        Flashcards belong to a course. <Link to="/courses" className="font-semibold underline">Add a course first.</Link>
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">Flashcards</h1>
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Filter by course" className="rounded-md border border-line bg-white px-3 py-2">
          <option value="">All courses</option>
          {courses.map((c) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      <div className="flex gap-1 rounded-md bg-line/60 p-1 text-sm font-semibold sm:w-fit">
        {[
          ["review", "Review"],
          ["manage", "Manage cards"],
        ].map(([key, label]) => (
          <button key={key} onClick={() => setTab(key)} className={`flex-1 rounded px-4 py-1.5 ${tab === key ? "bg-white shadow-sm" : ""}`}>
            {label}
          </button>
        ))}
      </div>

      {tab === "review" ? <Review courseId={courseId} /> : <Manage courses={courses} courseId={courseId} />}
    </div>
  );
}
