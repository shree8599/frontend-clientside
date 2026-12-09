import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import { fmtMinutes } from "../utils/format.js";

const clock = (ms) => {
  const s = Math.floor(ms / 1000);
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

export default function Study() {
  const [week, setWeek] = useState(null);
  const [courseId, setCourseId] = useState("");
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [manual, setManual] = useState("");
  const [error, setError] = useState("");
  const startedAt = useRef(0);
  const banked = useRef(0);

  const load = useCallback(() => {
    api
      .get("/sessions/week")
      .then((res) => {
        setWeek(res.data);
        setCourseId((id) => id || res.data.byCourse[0]?.course._id || "");
      })
      .catch((err) => setError(errorMessage(err)));
  }, []);

  useEffect(load, [load]);

  // The timer measures real time, so it stays accurate if the tab is in the background
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => setElapsed(banked.current + Date.now() - startedAt.current), 500);
    return () => clearInterval(id);
  }, [running]);

  const start = () => {
    startedAt.current = Date.now();
    setRunning(true);
  };
  const pause = () => {
    banked.current += Date.now() - startedAt.current;
    setElapsed(banked.current);
    setRunning(false);
  };
  const reset = () => {
    banked.current = 0;
    setElapsed(0);
    setRunning(false);
  };

  const log = async (minutes) => {
    setError("");
    if (!courseId) return setError("Pick a course first.");
    if (!minutes || minutes < 1) return setError("Study for at least a minute before saving.");
    try {
      await api.post("/sessions", { course: courseId, minutes });
      reset();
      setManual("");
      load();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const saveTimer = () => {
    const total = running ? banked.current + Date.now() - startedAt.current : banked.current;
    log(Math.round(total / 60000));
  };

  if (!week) return error ? <ErrorBanner message={error} /> : <p className="text-ink/60">Loading...</p>;

  if (week.byCourse.length === 0) {
    return (
      <p className="rounded-lg border border-dashed border-line p-10 text-center">
        <Link to="/courses" className="font-semibold underline">Add a course</Link> to start tracking study time.
      </p>
    );
  }

  const max = Math.max(60, ...week.byCourse.map((b) => b.minutes));

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-extrabold">Study timer</h1>
      <ErrorBanner message={error} />

      <section className="rounded-lg border border-line bg-white p-6 text-center">
        <select value={courseId} onChange={(e) => setCourseId(e.target.value)} aria-label="Course you are studying" className="mb-4 rounded-md border border-line px-3 py-2">
          {week.byCourse.map((b) => (
            <option key={b.course._id} value={b.course._id}>{b.course.name}</option>
          ))}
        </select>

        <p className="mb-5 text-6xl font-extrabold tabular-nums">{clock(elapsed)}</p>

        <div className="flex flex-wrap justify-center gap-3">
          {running ? (
            <button onClick={pause} className="rounded-md bg-ink px-6 py-2 font-semibold text-white">Pause</button>
          ) : (
            <button onClick={start} className="rounded-md bg-ink px-6 py-2 font-semibold text-white">
              {elapsed > 0 ? "Resume" : "Start studying"}
            </button>
          )}
          <button onClick={saveTimer} disabled={elapsed < 60000} className="rounded-md bg-marker px-6 py-2 font-semibold disabled:opacity-40">
            Save session
          </button>
          <button onClick={reset} className="rounded-md border border-line px-4 py-2">Reset</button>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-2 border-t border-line pt-5 text-sm">
          <label htmlFor="manual">Studied without the timer?</label>
          <input id="manual" type="number" min="1" max="720" value={manual} onChange={(e) => setManual(e.target.value)} placeholder="minutes" className="w-24 rounded-md border border-line px-2 py-1" />
          <button onClick={() => log(Number(manual))} className="rounded-md border border-line px-3 py-1 font-semibold">Add</button>
        </div>
      </section>

      <section>
        <h2 className="mb-1 text-lg font-bold">Last 7 days</h2>
        <p className="mb-4 text-sm text-ink/70">{fmtMinutes(week.totalMinutes)} studied in total</p>
        <ul className="space-y-3">
          {week.byCourse.map((b) => (
            <li key={b.course._id}>
              <div className="mb-1 flex justify-between text-sm">
                <span className="font-semibold">{b.course.name}</span>
                <span className="text-ink/70">{fmtMinutes(b.minutes)}</span>
              </div>
              <div className="h-3 rounded-full bg-line">
                <div className="h-3 rounded-full" style={{ width: `${(b.minutes / max) * 100}%`, background: b.course.color }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
