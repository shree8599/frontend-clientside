export const COURSE_COLORS = ["#3b6cf6", "#2f9e6b", "#d9822b", "#c43d6b", "#7a4fd1", "#0f8fa3"];

export const fmtDate = (d) =>
  new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", timeZone: "UTC" });

export const dueText = (a) => {
  if (a.overdue) {
    const days = Math.max(1, Math.ceil(-a.daysLeft));
    return `Overdue by ${days} ${days === 1 ? "day" : "days"}`;
  }
  if (a.daysLeft < 1) return "Due today";
  if (a.daysLeft < 2) return "Due tomorrow";
  return `Due in ${Math.ceil(a.daysLeft)} days`;
};

export const fmtMinutes = (m) => {
  const h = Math.floor(m / 60);
  const min = m % 60;
  if (h === 0) return `${min}m`;
  return min === 0 ? `${h}h` : `${h}h ${min}m`;
};

// Plain-language explanation of where the student stands in a course
export const gradeMessage = (s) => {
  switch (s.status) {
    case "on_track":
      if (s.gradedWeight === 0)
        return `Nothing is graded yet. You need an average of ${s.needed}% across everything to reach ${s.target}%.`;
      return `You need an average of ${s.needed}% on the remaining ${s.remainingWeight}% to reach ${s.target}%.`;
    case "secured":
      return `You've already banked enough for ${s.target}%. Everything from here is a bonus.`;
    case "out_of_reach":
      return `Reaching ${s.target}% would need more than 100% on the remaining work. Your best possible final is ${
        Math.round((s.earned + s.remainingWeight) * 10) / 10
      }%. Consider lowering the target.`;
    case "achieved":
      return `Course finished at ${s.finalGrade}%. You hit your ${s.target}% target.`;
    case "missed":
      return `Course finished at ${s.finalGrade}%, short of your ${s.target}% target.`;
    default:
      return "Add your assessments to see what you need.";
  }
};

export const statusTone = (status) =>
  ({
    secured: "bg-emerald-100 text-emerald-800",
    achieved: "bg-emerald-100 text-emerald-800",
    on_track: "bg-sky-100 text-sky-800",
    out_of_reach: "bg-rose-100 text-rose-800",
    missed: "bg-rose-100 text-rose-800",
  }[status] || "bg-line text-ink");

export const statusLabel = (status) =>
  ({
    secured: "Target secured",
    achieved: "Target met",
    on_track: "In reach",
    out_of_reach: "Out of reach",
    missed: "Target missed",
  }[status] || "No data");
