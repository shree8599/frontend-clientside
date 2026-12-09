import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const links = [
  { to: "/", label: "Today", end: true },
  { to: "/courses", label: "Courses" },
  { to: "/flashcards", label: "Flashcards" },
  { to: "/study", label: "Study timer" },
];

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="border-b border-line bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <Link to="/" className="text-xl font-extrabold tracking-tight">
          <span className="rounded bg-marker px-1.5">Sem</span>ester
        </Link>

        {user ? (
          <nav className="flex flex-wrap items-center gap-1 text-sm font-medium">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                className={({ isActive }) =>
                  `rounded-md px-3 py-1.5 ${isActive ? "bg-ink text-white" : "hover:bg-paper"}`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <button
              onClick={() => {
                logout();
                navigate("/login");
              }}
              className="ml-2 rounded-md border border-line px-3 py-1.5 hover:bg-paper"
            >
              Log out
            </button>
          </nav>
        ) : (
          <nav className="flex gap-3 text-sm font-medium">
            <Link to="/login" className="px-3 py-1.5 hover:underline">Log in</Link>
            <Link to="/register" className="rounded-md bg-ink px-3 py-1.5 text-white">
              Create account
            </Link>
          </nav>
        )}
      </div>
    </header>
  );
}
