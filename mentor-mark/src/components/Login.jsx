import { useState } from "react";

function Login({ initialRole = "student", onLoginSuccess, onCancel }) {
  const [role, setRole] = useState(initialRole);
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!identifier.trim()) {
      setError(role === "student" ? "Please enter your Student Name or Roll Number." : "Please enter your Mentor Name or Email.");
      return;
    }
    if (!password.trim()) {
      setError("Please enter a password (any password works for demo).");
      return;
    }

    setError("");
    onLoginSuccess({
      role: role,
      name: identifier.trim(),
      loggedInAt: new Date().toISOString()
    });
  };

  const handleQuickDemoStudent = () => {
    onLoginSuccess({
      role: "student",
      name: "Aarav Sharma (Student)",
      loggedInAt: new Date().toISOString()
    });
  };

  const handleQuickDemoMentor = () => {
    onLoginSuccess({
      role: "mentor",
      name: "Dr. Rajesh Deshmukh (Mentor)",
      loggedInAt: new Date().toISOString()
    });
  };

  return (
    <div className="login-page-wrapper">
      <div className="login-card">
        <div className="login-header">
          <h2>MentorMark Access Portal</h2>
          <p>Please log in to access your internship work report workflow.</p>
        </div>

        <div className="role-switcher-tabs">
          <button
            type="button"
            className={`role-tab-btn ${role === "student" ? "role-tab-active" : ""}`}
            onClick={() => {
              setRole("student");
              setError("");
            }}
          >
            🎓 Student Login
          </button>
          <button
            type="button"
            className={`role-tab-btn ${role === "mentor" ? "role-tab-active" : ""}`}
            onClick={() => {
              setRole("mentor");
              setError("");
            }}
          >
            👔 Industry Mentor Login
          </button>
        </div>

        {error && (
          <div className="login-error-banner" role="alert">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="login-form">
          <div className="form-group">
            <label className="form-label required-label">
              {role === "student" ? "Student Full Name / Enrollment No." : "Mentor Name / Work Email"}
            </label>
            <input
              type="text"
              className="form-input"
              placeholder={role === "student" ? "e.g. Aarav Sharma" : "e.g. Dr. Rajesh Deshmukh"}
              value={identifier}
              onChange={(e) => {
                setIdentifier(e.target.value);
                if (e.target.value.trim()) setError("");
              }}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label required-label">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter password (e.g. 123456)"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (e.target.value.trim()) setError("");
              }}
            />
          </div>

          <button type="submit" className="btn btn-primary btn-block btn-lg">
            Log In as {role === "student" ? "Student" : "External Mentor"}
          </button>

          <div className="demo-quick-login-box">
            <p className="demo-box-title">⚡ Quick 1-Click Presentation Logins:</p>
            <div className="demo-quick-buttons">
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={handleQuickDemoStudent}
              >
                Log In as Demo Student
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline"
                onClick={handleQuickDemoMentor}
              >
                Log In as Demo Mentor
              </button>
            </div>
          </div>

          {onCancel && (
            <div className="login-back-home">
              <button
                type="button"
                className="btn-link"
                onClick={onCancel}
              >
                ← Back to Home
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}

export default Login;
