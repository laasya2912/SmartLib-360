
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  GraduationCap,
  Hash,
  ArrowRight,
} from "lucide-react";
import { apiRequest } from "../api";
import "./StudentRegister.css";

function StudentRegister() {
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    studentId: "",
    department: "",
    year: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
    setSuccess("");
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await apiRequest("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          student_id: formData.studentId.trim(),
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          department: formData.department,
          year: Number(formData.year),
        }),
      });

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="register-page">
      <Link to="/" className="register-brand">
        <span className="register-brand-icon">
          <BookOpen size={23} />
        </span>
        <span>SMARTLIB<strong>360</strong></span>
      </Link>

      <div className="register-container">
        <div className="register-visual">
          <p className="register-eyebrow">BEGIN YOUR JOURNEY</p>
          <h1>A new chapter <span>starts here.</span></h1>
          <p>
            Create your student account and step into a smarter,
            more connected library experience.
          </p>

          <div className="register-book-decoration">
            <div className="register-book register-book-one"></div>
            <div className="register-book register-book-two"></div>
            <div className="register-book register-book-three">
              <BookOpen size={42} />
              <span>YOUR NEXT<br />CHAPTER</span>
            </div>
          </div>
        </div>

        <div className="register-card">
          <div className="register-heading">
            <span className="register-label">JOIN SMARTLIB360</span>
            <h2>Create Account</h2>
            <p>Enter your details to get started.</p>
          </div>

          <form onSubmit={handleRegister} autoComplete="off">
            <div className="register-field">
              <label>Full Name</label>
              <div className="register-input">
                <User size={18} />
                <input
                  type="text"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  minLength={2}
                  maxLength={100}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>College Email</label>
              <div className="register-input">
                <Mail size={18} />
                <input
                  type="email"
                  name="email"
                   autoComplete="off"
                  placeholder="Enter your college email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>Student ID / Roll Number</label>
              <div className="register-input">
                <Hash size={18} />
                <input
                  type="text"
                  name="studentId"
                  placeholder="Enter your student ID"
                  value={formData.studentId}
                  onChange={handleChange}
                  maxLength={30}
                  required
                />
              </div>
            </div>

            <div className="register-field">
              <label>Department</label>
              <div className="register-input">
                <GraduationCap size={18} />
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select department</option>
                  <option value="CSE">Computer Science</option>
                  <option value="AIML">Artificial Intelligence & ML</option>
                  <option value="IT">Information Technology</option>
                  <option value="ECE">Electronics & Communication</option>
                  <option value="EEE">Electrical & Electronics</option>
                  <option value="MECH">Mechanical Engineering</option>
                  <option value="CIVIL">Civil Engineering</option>
                  <option value="OTHER">Other</option>
                </select>
              </div>
            </div>

            <div className="register-field">
              <label>Year of Study</label>
              <div className="register-input">
                <GraduationCap size={18} />
                <select
                  name="year"
                  value={formData.year}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select year</option>
                  <option value="1">1st Year</option>
                  <option value="2">2nd Year</option>
                  <option value="3">3rd Year</option>
                  <option value="4">4th Year</option>
                  <option value="5">5th Year</option>
                </select>
              </div>
            </div>

            <div className="register-field">
              <label>Password</label>
              <div className="register-input">
                <Lock size={18} />
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  autoComplete="new-password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  minLength={8}
                  maxLength={128}
                  required
                />
                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <div className="register-field">
              <label>Confirm Password</label>
              <div className="register-input">
                <Lock size={18} />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  autoComplete="new-password"
                  placeholder="Re-enter your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="register-password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="register-error" role="alert">
                {error}
              </p>
            )}

            {success && (
              <p className="register-success" role="status">
                {success}
              </p>
            )}

            <button
              type="submit"
              className="register-submit"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account"}
              {!loading && <ArrowRight size={18} />}
            </button>
          </form>

          <p className="register-login-link">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default StudentRegister;
