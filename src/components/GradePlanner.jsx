import { useState } from "react";
import { gradeMessage, statusTone, statusLabel } from "../utils/format.js";

/**
 * Shows the grade bar (banked points vs target) and a "what if" slider
 * so a student can test scenarios like "what if I only get 60% on the final?"
 */
export default function GradePlanner({ summary, color = "#3b6cf6", unlistedWeight = 0 }) {
  const [guess, setGuess] = useState(null);
  const s = summary;
  const slider = guess ?? Math.round(s.needed ?? 70);
  const projected = Math.round((s.earned + (s.remainingWeight * slider) / 100) * 10) / 10;

  return (
    <section className="rounded-lg border border-line bg-white p-5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-bold">Grade planner</h2>
        <span className={`rounded px-2 py-0.5 text-xs font-bold ${statusTone(s.status)}`}>
          {statusLabel(s.status)}
        </span>
      </div>

      <p className="mb-4 max-w-prose">{gradeMessage(s)}</p>

      {/* Bar: filled = points already earned, tick = target */}
      <div className="relative mb-1 h-4 rounded-full bg-line" aria-hidden="true">
        <div
          className="absolute inset-y-0 left-0 rounded-full"
          style={{ width: `${Math.min(100, s.earned)}%`, background: color }}
        />
        <div
          className="absolute -top-1 h-6 w-0.5 bg-ink"
          style={{ left: `${s.target}%` }}
          title={`Target ${s.target}%`}
        />
      </div>
      <p className="mb-5 text-sm text-ink/70">
        {s.earned} points banked out of 100 · target {s.target}
        {unlistedWeight > 0 && ` · ${unlistedWeight}% of the grade isn't listed yet`}
      </p>

      {s.remainingWeight > 0 && (
        <div className="rounded-md bg-paper p-4">
          <label htmlFor="whatif" className="mb-2 block text-sm font-semibold">
            What if I average {slider}% on the remaining {s.remainingWeight}%?
          </label>
          <input
            id="whatif"
            type="range"
            min="0"
            max="100"
            value={slider}
            onChange={(e) => setGuess(Number(e.target.value))}
            className="w-full accent-brand"
          />
          <p className="mt-2 text-sm">
            Final grade would be <strong className="text-base">{projected}%</strong>{" "}
            <span className={projected >= s.target ? "text-emerald-700" : "text-rose-700"}>
              ({projected >= s.target ? "meets" : "misses"} your {s.target}% target)
            </span>
          </p>
        </div>
      )}
    </section>
  );
}
