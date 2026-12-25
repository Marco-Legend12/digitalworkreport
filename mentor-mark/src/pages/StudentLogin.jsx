import { useState } from 'react';
import { GraduationCapIcon, ArrowRightIcon, AlertTriangleIcon, CheckCircleIcon } from '../components/common/Icons';

const STUDENTS_STORAGE_KEY = 'mentormark_students_db';

const defaultStudents = [
  {
    name: 'Aarav Sharma',
    enrollment: 'EN2024CS0092',
    course: 'B.Tech Computer Science & Engineering',
    password: 'password123'
  }
];

export default function StudentLogin({ onLoginSuccess, onCancel, onSwitchToMentor }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [enrollment, setEnrollment] = useState('');
  const [course, setCourse] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const getStoredStudents = () => {
    try {
      const raw = localStorage.getItem(STUDENTS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultStudents;
    } catch {
      return defaultStudents;
    }
  };

  const saveStudents = (students) => {
    try {
      localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    } catch {
      void 0;
    }
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your Student Name or Enrollment Number.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    const students = getStoredStudents();
    const cleanQuery = name.trim().toLowerCase();
    const existing = students.find(
      s => (s.name.toLowerCase() === cleanQuery || s.enrollment.toLowerCase() === cleanQuery) && s.password === password
    );

    if (existing) {
      onLoginSuccess({
        role: 'student',
        name: existing.name,
        enrollment: existing.enrollment,
        course: existing.course,
        loggedInAt: new Date().toISOString()
      });
    } else {
      const matchNameOnly = students.find(
        s => s.name.toLowerCase() === cleanQuery || s.enrollment.toLowerCase() === cleanQuery
      );
      if (matchNameOnly) {
        setError('Incorrect password for this student account.');
      } else {
        const newStudent = {
          name: name.trim(),
          enrollment: enrollment.trim() || `EN${Math.floor(100000 + Math.random() * 900000)}`,
          course: course.trim() || '',
          password: password
        };
        const updated = [...students, newStudent];
        saveStudents(updated);
        onLoginSuccess({
          role: 'student',
          name: newStudent.name,
          enrollment: newStudent.enrollment,
          course: newStudent.course,
          loggedInAt: new Date().toISOString()
        });
      }
    }
  };

  const handleRegister = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your Full Name.');
      return;
    }
    if (!enrollment.trim()) {
      setError('Please enter your Enrollment / Roll Number.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setError('Please provide a password of at least 4 characters.');
      return;
    }

    const students = getStoredStudents();
    const existing = students.find(s => s.enrollment.toLowerCase() === enrollment.trim().toLowerCase());
    if (existing) {
      setError('A student with this Enrollment Number already exists. Please sign in instead.');
      return;
    }

    const newStudent = {
      name: name.trim(),
      enrollment: enrollment.trim().toUpperCase(),
      course: course.trim() || '',
      password: password
    };

    const updated = [...students, newStudent];
    saveStudents(updated);
    setSuccessMsg('Account created successfully! Logging you in...');
    setTimeout(() => {
      onLoginSuccess({
        role: 'student',
        name: newStudent.name,
        enrollment: newStudent.enrollment,
        course: newStudent.course,
        loggedInAt: new Date().toISOString()
      });
    }, 600);
  };

  return (
    <div className="login-page-wrapper" style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 'var(--space-6)',
      background: 'radial-gradient(circle at top, rgba(53, 68, 90, 0.4) 0%, var(--bg-main) 70%)'
    }}>
      <div className="login-card card" style={{
        width: '100%',
        maxWidth: '460px',
        padding: 'var(--space-8)',
        border: '1px solid var(--border-subtle)',
        boxShadow: 'var(--shadow-xl)',
        background: 'var(--card-bg)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-6)' }}>
          <div style={{
            width: '52px',
            height: '52px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--card-secondary)',
            border: '1px solid var(--gold)',
            color: 'var(--gold-light)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto var(--space-3) auto'
          }}>
            <GraduationCapIcon size={28} />
          </div>
          <h2 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold-light)', margin: '0 0 4px 0', fontFamily: 'var(--font-heading)' }}>
            Student Academic Portal
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0 }}>
            {isRegistering ? 'Create your dynamic student profile' : 'Sign in to log and track your internship diary'}
          </p>
        </div>

        <div style={{
          display: 'flex',
          background: 'var(--card-secondary)',
          borderRadius: 'var(--radius-md)',
          padding: '4px',
          marginBottom: 'var(--space-5)',
          border: '1px solid var(--border-subtle)'
        }}>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '8px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              background: !isRegistering ? 'var(--color-gold-gradient)' : 'transparent',
              color: !isRegistering ? '#17202C' : 'var(--text-secondary)'
            }}
            onClick={() => { setIsRegistering(false); setError(''); }}
          >
            Sign In
          </button>
          <button
            type="button"
            style={{
              flex: 1,
              padding: '8px',
              fontSize: '12px',
              fontWeight: 600,
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              cursor: 'pointer',
              background: isRegistering ? 'var(--color-gold-gradient)' : 'transparent',
              color: isRegistering ? '#17202C' : 'var(--text-secondary)'
            }}
            onClick={() => { setIsRegistering(true); setError(''); }}
          >
            Create New Account
          </button>
        </div>

        {error && (
          <div className="alert-banner warning" style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)' }}>
            <AlertTriangleIcon size={16} />
            <span style={{ fontSize: 'var(--text-xs)' }}>{error}</span>
          </div>
        )}

        {successMsg && (
          <div className="alert-banner info" style={{ marginBottom: 'var(--space-4)', padding: 'var(--space-3)', color: 'var(--gold-light)' }}>
            <CheckCircleIcon size={16} />
            <span style={{ fontSize: 'var(--text-xs)' }}>{successMsg}</span>
          </div>
        )}

        <form onSubmit={isRegistering ? handleRegister : handleSignIn} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          <div className="form-group">
            <label className="form-label required">Student Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Aarav Sharma"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setError('');
              }}
              autoFocus
            />
          </div>

          {isRegistering && (
            <div className="form-group">
              <label className="form-label required">Enrollment / Roll Number</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. EN2024CS0092"
                value={enrollment}
                onChange={(e) => {
                  setEnrollment(e.target.value);
                  if (e.target.value.trim()) setError('');
                }}
              />
            </div>
          )}

          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Degree / Course Program</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. B.Tech Computer Science & Engineering"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
              />
            </div>
          )}

          <div className="form-group">
            <label className="form-label required">Password</label>
            <input
              type="password"
              className="form-input"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                if (e.target.value.trim()) setError('');
              }}
            />
          </div>

          <button
            type="submit"
            className="btn btn-gold"
            style={{ width: '100%', marginTop: 'var(--space-2)' }}
          >
            <span>{isRegistering ? 'Register & Open Portal' : 'Sign In as Student'}</span>
            <ArrowRightIcon size={16} />
          </button>
        </form>

        <div style={{
          marginTop: 'var(--space-6)',
          borderTop: '1px solid var(--border-subtle)',
          paddingTop: 'var(--space-4)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 'var(--text-xs)'
        }}>
          <button
            type="button"
            className="text-btn"
            onClick={onCancel}
            style={{ color: 'var(--text-secondary)' }}
          >
            ← Public Home
          </button>

          <button
            type="button"
            className="text-btn"
            onClick={onSwitchToMentor}
            style={{ color: 'var(--gold)' }}
          >
            Mentor Sign In →
          </button>
        </div>
      </div>
    </div>
  );
}
