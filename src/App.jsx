
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./Home";
import StudentLogin from "./pages/StudentLogin";
import StudentRegister from "./pages/StudentRegister";
import StudentDashboard from "./pages/StudentDashboard";

import LibrarianLogin from "./pages/LibrarianLogin";
import LibrarianDashboard from "./pages/LibrarianDashboard";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Home */}
        <Route path="/" element={<Home />} />

        {/* Student */}
        <Route path="/login" element={<StudentLogin />} />
        <Route path="/register" element={<StudentRegister />} />
        <Route path="/dashboard" element={<StudentDashboard />} />

        {/* Librarian */}
        <Route path="/librarian/login" element={<LibrarianLogin />} />
        <Route path="/librarian/dashboard" element={<LibrarianDashboard />} />

        {/* Fallback */}
        <Route path="*" element={<StudentLogin />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;

