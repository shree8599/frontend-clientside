import { Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import Today from "./pages/Today.jsx";
import Courses from "./pages/Courses.jsx";
import CourseDetail from "./pages/CourseDetail.jsx";
import Flashcards from "./pages/Flashcards.jsx";
import Study from "./pages/Study.jsx";

const guard = (el) => <ProtectedRoute>{el}</ProtectedRoute>;

export default function App() {
  return (
    <>
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <Routes>
          <Route path="/" element={guard(<Today />)} />
          <Route path="/courses" element={guard(<Courses />)} />
          <Route path="/courses/:id" element={guard(<CourseDetail />)} />
          <Route path="/flashcards" element={guard(<Flashcards />)} />
          <Route path="/study" element={guard(<Study />)} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
