import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { dueText, fmtDate, fmtMinutes, statusLabel, statusTone } from "../utils/format.js";

function Stat({ label, value, to }) {
  const body = (
    <div className="rounded-lg border border-line bg-white p-4 hover:border-ink">
      <p className="text-2xl font-extrabold">{value}</p>
      <p className="text-sm text-ink/70">{label}</p>
    </div>
  );
  return to ? <Link to={to}>{body}</Link> : body;
}

export default function Today() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    api
      .get("/dashboard")
      .then((res) => setData(res.data))
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  const markSubmitted = async (id) => {
    try {
      await api.put(`/assessments/${id}`, { submitted: true });
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!data) return error ? <ErrorBanner message={error} /> : <p className="text-ink/60">Loading your week...</p>;

  if (data.courses.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-line p-10 text-center">
        <h1 className="mb-2 text-2xl font-extrabold">Start with your courses</h1>
        <p className="mb-4 text-ink/70">
          Add each course, then its assignments and exams. Semester will tell you what to work on first.
        </p>
        <Link to="/courses" className="rounded-md bg-ink px-4 py-2 font-semibold text-white">
          Add your first course
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <ErrorBanner message={error} />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <Stat label="flashcards due for review" value={data.dueCards} to="/flashcards" />
        <Stat label="hours of work due in 7 days" value={data.next7Hours} />
        <Stat label="studied in the last 7 days" value={fmtMinutes(data.weekMinutes)} to="/study" />
      </div>

      <section>
        <h1 className="mb-1 text-2xl font-extrabold">Do this next</h1>
        <p className="mb-4 text-sm text-ink/70">
          Ranked by how much each item is worth and how soon it is due.
          {data.overdueCount > 0 && ` ${data.overdueCount} overdue.`}
        </p>

        {data.priorities.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-8 text-center text-ink/60">
            Nothing pending. Add upcoming work in a course to see it here.
          </p>
        ) : (
          <ol className="space-y-3">
            {data.priorities.map((a, i) => (
              <li
                key={a._id}
                className={`flex items-center gap-4 rounded-lg border bg-white p-4 ${
                  i === 0 ? "border-ink border-l-8 border-l-marker" : "border-line"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{a.title}</p>
                  <p className="text-sm text-ink/70">
                    <Link to={`/courses/${a.course?._id}`} className="inline-flex items-center gap-1.5 hover:underline">
                      <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: a.course?.color }} />
                      {a.course?.name}
                    </Link>
                    {" · "}worth {a.weight}% · {fmtDate(a.dueDate)}
                  </p>
                  <p className="mt-1 text-sm">
                    <span className={a.overdue ? "font-bold text-rose-700" : "font-semibold"}>{dueText(a)}</span>
                    {!a.overdue && a.hoursEstimate > 0 && (
                      <span className="text-ink/70">
                        {" "}· about {a.hoursPerDay}h a day to finish on time
                      </span>
                    )}
                  </p>
                </div>
                <button
                  onClick={() => markSubmitted(a._id)}
                  className="shrink-0 rounded-md border border-line px-3 py-1.5 text-sm font-semibold hover:bg-paper"
                >
                  Mark submitted
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">Where you stand</h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {data.courses.map((c) => (
            <li key={c._id}>
              <Link to={`/courses/${c._id}`} className="block rounded-lg border border-line bg-white p-4 hover:border-ink">
                <div className="mb-1 flex items-center justify-between gap-2">
                  <span className="flex items-center gap-2 font-bold">
                    <span className="h-3 w-3 rounded-full" style={{ background: c.color }} />
                    {c.name}
                  </span>
                  <span className={`rounded px-2 py-0.5 text-xs font-bold ${statusTone(c.summary.status)}`}>
                    {statusLabel(c.summary.status)}
                  </span>
                </div>
                <p className="text-sm text-ink/70">
                  {c.summary.currentGrade !== null ? `Average ${c.summary.currentGrade}%` : "Nothing graded yet"} · target {c.summary.target}%
                  {c.summary.needed !== null && c.summary.status === "on_track" && ` · need ${c.summary.needed}% from here`}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
