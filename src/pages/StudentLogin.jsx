
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { BookOpen, Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import { apiRequest } from "../api";
import "./StudentLogin.css";

function StudentLogin() {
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
      const response = await apiRequest("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      localStorage.setItem("access_token", response.access_token);
      localStorage.setItem("studentName", response.name);
      localStorage.setItem("studentId", response.student_id);

      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-decoration decoration-one"></div>
      <div className="login-decoration decoration-two"></div>

      <Link to="/" className="login-brand">
        <span className="brand-icon"><BookOpen size={23} /></span>
        <span>SMARTLIB<strong>360</strong></span>
      </Link>

      <div className="login-container">
        <div className="login-visual">
          <p className="login-eyebrow">YOUR WORLD OF KNOWLEDGE</p>
          <h1>Every book opens a <span>new world.</span></h1>
          <p className="login-visual-description">
            Discover, explore and learn. Your personal library
            experience begins here.
          </p>

          <div className="login-book-art">
            <div className="art-book art-book-back"></div>
            <div className="art-book art-book-middle"></div>
            <div className="art-book art-book-front">
              <BookOpen size={48} />
              <span>READ<br />EXPLORE<br />GROW</span>
            </div>
          </div>
        </div>

        <div className="login-card">
          <div className="login-card-heading">
            <span className="welcome-label">WELCOME BACK</span>
            <h2>Student Login</h2>
            <p>Sign in to continue your learning journey.</p>
          </div>

          <form onSubmit={handleLogin} autoComplete="off">
            <label htmlFor="student-email">Email Address</label>
            <div className="login-input-wrapper">
              <Mail size={18} />
              <input
                id="student-email"
                type="email"
                autoComplete="off"
                placeholder="Enter your college email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <label htmlFor="student-password">Password</label>
            <div className="login-input-wrapper">
              <Lock size={18} />
              <input
                id="student-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>

            <div className="login-options">
              <label className="remember-option">
                <input type="checkbox" />
                Remember me
              </label>
              <a href="#forgot-password">Forgot password?</a>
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
              {loading ? "Signing In..." : "Sign In"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <div className="login-divider">
            <span>NEW TO SMARTLIB?</span>
          </div>

          <Link to="/register" className="create-account">
            Create Student Account
          </Link>

          <p className="login-footer">
            By continuing, you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentLogin;
