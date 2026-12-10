
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
} from "lucide-react";
import { apiRequest } from "../api";
import "./StudentLogin.css";

function LibrarianLogin() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await apiRequest("/api/librarian/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      localStorage.setItem("access_token", response.access_token);
      localStorage.setItem("librarianName", response.name);
      localStorage.removeItem("studentName");
      localStorage.removeItem("studentId");

      navigate("/librarian/dashboard");
    } catch (err) {
      setError(err.message || "Librarian login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <Link to="/" className="login-brand">
        <span className="brand-icon">
          <BookOpen size={23} />
        </span>
        <span>
          SMARTLIB<strong>360</strong>
        </span>
      </Link>

      <div className="login-container">
        <div className="login-visual">
          <p className="login-eyebrow">LIBRARY MANAGEMENT PORTAL</p>

          <h1>
            Manage knowledge. <span>Inspire minds.</span>
          </h1>

          <p className="login-visual-description">
            Your central workspace to manage books, monitor
            library activity and keep your library organized.
          </p>

          <div className="login-book-art">
            <div className="art-book art-book-back"></div>
            <div className="art-book art-book-middle"></div>

            <div className="art-book art-book-front">
              <BookOpen size={48} />
              <span>
                MANAGE
                <br />
                ORGANIZE
                <br />
                INSPIRE
              </span>
            </div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-heading">
            <span className="welcome-label">LIBRARIAN ACCESS</span>
            <h2>Librarian Login</h2>
            <p>Sign in to manage your SmartLib360 library.</p>
          </div>

          <form onSubmit={handleLogin} autoComplete="off">
            <label htmlFor="librarian-email">Email Address</label>

            <div className="login-input-wrapper">
              <Mail size={18} />

              <input
                id="librarian-email"
                type="email"
                placeholder="Enter your registered email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>

            <label htmlFor="librarian-password">Password</label>

            <div className="login-input-wrapper">
              <Lock size={18} />

              <input
                id="librarian-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>

            {error && (
              <p className="login-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Signing In..." : "Access Dashboard"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-divider">
            <span>SMARTLIB360</span>
          </div>

          <Link to="/login" className="create-account">
            Student Login
          </Link>

          <p className="login-footer">
            Authorized librarian access only.
          </p>
        </div>
      </div>
    </div>
  );
}

export default LibrarianLogin;
