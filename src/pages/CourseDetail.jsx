import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api, { errorMessage } from "../api.js";
import ErrorBanner from "../components/ErrorBanner.jsx";
import GradePlanner from "../components/GradePlanner.jsx";
import AssessmentForm from "../components/AssessmentForm.jsx";
import { fmtDate } from "../utils/format.js";

function Row({ a, onChange, onDelete }) {
  const [score, setScore] = useState(a.score ?? "");

  const saveScore = () => {
    const next = score === "" ? null : Number(score);
    if (next !== (a.score ?? null)) onChange(a._id, { score: next });
  };

  return (
    <li className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-white p-4">
      <div className="min-w-0 flex-1">
        <p className={`font-bold ${a.submitted && a.score === null ? "text-ink/50 line-through" : ""}`}>{a.title}</p>
        <p className="text-sm text-ink/70">
          {a.type} · due {fmtDate(a.dueDate)} · worth {a.weight}% · ~{a.hoursEstimate}h
        </p>
      </div>

      {a.score === null && (
        <label className="flex items-center gap-1.5 text-sm">
          <input
            type="checkbox"
            checked={a.submitted}
            onChange={(e) => onChange(a._id, { submitted: e.target.checked })}
            className="h-4 w-4 accent-brand"
          />
          Submitted
        </label>
      )}

      <label className="flex items-center gap-1.5 text-sm">
        Score
        <input
          type="number"
          min="0"
          max="100"
          value={score}
          onChange={(e) => setScore(e.target.value)}
          onBlur={saveScore}
          onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
          placeholder="%"
          aria-label={`Score for ${a.title}`}
          className="w-20 rounded-md border border-line px-2 py-1"
        />
      </label>

      <button onClick={() => onDelete(a._id)} className="rounded px-2 py-1 text-sm text-rose-700 hover:bg-rose-50">
        Delete
      </button>
    </li>
  );
}

export default function CourseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [course, setCourse] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      api
        .get(`/courses/${id}`)
        .then((res) => setCourse(res.data))
        .catch((err) => setError(errorMessage(err))),
    [id]
  );

  useEffect(() => {
    load();
  }, [load]);

  // Run an API call, then reload so the grade summary (computed on the server) stays correct
  const run = async (fn) => {
    setError("");
    try {
      await fn();
      await load();
      return true;
    } catch (err) {
      setError(errorMessage(err));
      return false;
    }
  };

  const addAssessment = (payload) => run(() => api.post("/assessments", { ...payload, course: id }));
  const updateAssessment = (aid, changes) => run(() => api.put(`/assessments/${aid}`, changes));
  const deleteAssessment = (aid) => run(() => api.delete(`/assessments/${aid}`));

  const deleteCourse = async () => {
    if (!window.confirm("Delete this course and all its assignments, flashcards and study time?")) return;
    try {
      await api.delete(`/courses/${id}`);
      navigate("/courses");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const updateTarget = (e) => {
    const value = Number(e.target.value);
    if (value >= 0 && value <= 100 && value !== course.targetGrade) {
      run(() => api.put(`/courses/${id}`, { targetGrade: value }));
    }
  };

  if (!course) return error ? <ErrorBanner message={error} /> : <p className="text-ink/60">Loading...</p>;

  const listed = course.assessments.reduce((s, a) => s + a.weight, 0);
  const unlisted = Math.max(0, Math.round((100 - listed) * 10) / 10);

  return (
    <div className="space-y-6">
      <Link to="/courses" className="text-sm underline">All courses</Link>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-3 text-2xl font-extrabold">
            <span className="h-4 w-4 rounded-full" style={{ background: course.color }} />
            {course.name}
          </h1>
          {course.code && <p className="text-ink/70">{course.code}</p>}
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          Target grade
          <input
            key={course.targetGrade}
            type="number"
            min="0"
            max="100"
            defaultValue={course.targetGrade}
            onBlur={updateTarget}
            className="w-20 rounded-md border border-line px-2 py-1 font-normal"
          />
          %
        </label>
      </div>

      <ErrorBanner message={error} />

      <GradePlanner summary={course.summary} color={course.color} unlistedWeight={unlisted} />

      <section className="space-y-3">
        <h2 className="text-lg font-bold">Assignments and exams</h2>
        {course.assessments.length === 0 ? (
          <p className="rounded-lg border border-dashed border-line p-6 text-center text-ink/60">
            Nothing added yet. Copy the grading breakdown from your syllabus below.
          </p>
        ) : (
          <ul className="space-y-3">
            {course.assessments.map((a) => (
              <Row key={a._id + (a.score ?? "") + a.submitted} a={a} onChange={updateAssessment} onDelete={deleteAssessment} />
            ))}
          </ul>
        )}
      </section>

      <AssessmentForm onAdd={addAssessment} />

      <button onClick={deleteCourse} className="text-sm text-rose-700 underline">
        Delete this course
      </button>
    </div>
  );
}
