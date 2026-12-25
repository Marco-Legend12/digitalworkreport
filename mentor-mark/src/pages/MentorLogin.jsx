import { useState } from 'react';
import { BriefcaseIcon, ArrowRightIcon, AlertTriangleIcon, CheckCircleIcon } from '../components/common/Icons';

const MENTORS_STORAGE_KEY = 'mentormark_mentors_db';

const defaultMentors = [
  {
    name: 'Dr. Rajesh Deshmukh',
    organization: 'Nexora Tech Solutions Pvt. Ltd.',
    designation: 'Principal Software Architect',
    email: 'rajesh.deshmukh@nexoratech.com',
    password: 'password123'
  }
];

export default function MentorLogin({ onLoginSuccess, onCancel, onSwitchToStudent }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [organization, setOrganization] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const getStoredMentors = () => {
    try {
      const raw = localStorage.getItem(MENTORS_STORAGE_KEY);
      return raw ? JSON.parse(raw) : defaultMentors;
    } catch {
      return defaultMentors;
    }
  };

  const saveMentors = (mentors) => {
    try {
      localStorage.setItem(MENTORS_STORAGE_KEY, JSON.stringify(mentors));
    } catch {
      void 0;
    }
  };

  const handleSignIn = (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Please enter your Mentor Name or Work Email.');
      return;
    }
    if (!password.trim()) {
      setError('Please enter your password.');
      return;
    }

    const mentors = getStoredMentors();
    const cleanQuery = name.trim().toLowerCase();
    const existing = mentors.find(
      m => (m.name.toLowerCase() === cleanQuery || (m.email && m.email.toLowerCase() === cleanQuery)) && m.password === password
    );

    if (existing) {
      onLoginSuccess({
        role: 'mentor',
        name: existing.name,
        organization: existing.organization || 'Industry Partner Organization',
        designation: existing.designation || 'Designated Industry Mentor',
        loggedInAt: new Date().toISOString()
      });
    } else {
      const matchNameOnly = mentors.find(
        m => m.name.toLowerCase() === cleanQuery || (m.email && m.email.toLowerCase() === cleanQuery)
      );
      if (matchNameOnly) {
        setError('Incorrect password for this mentor account.');
      } else {
        const newMentor = {
          name: name.trim(),
          organization: organization.trim() || 'Nexora Tech Solutions Pvt. Ltd.',
          designation: 'Designated Industry Mentor',
          email: `${name.trim().toLowerCase().replace(/\s+/g, '.')}@partner.org`,
          password: password
        };
        const updated = [...mentors, newMentor];
        saveMentors(updated);
        onLoginSuccess({
          role: 'mentor',
          name: newMentor.name,
          organization: newMentor.organization,
          designation: newMentor.designation,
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
    if (!organization.trim()) {
      setError('Please enter your Organization / Company Name.');
      return;
    }
    if (!password.trim() || password.length < 4) {
      setError('Please provide a password of at least 4 characters.');
      return;
    }

    const mentors = getStoredMentors();
    const newMentor = {
      name: name.trim(),
      organization: organization.trim(),
      designation: 'Designated Industry Mentor',
      email: email.trim() || `${name.trim().toLowerCase().replace(/\s+/g, '.')}@organization.com`,
      password: password
    };

    const updated = [...mentors, newMentor];
    saveMentors(updated);
    setSuccessMsg('Mentor profile registered! Loading portal...');
    setTimeout(() => {
      onLoginSuccess({
        role: 'mentor',
        name: newMentor.name,
        organization: newMentor.organization,
        designation: newMentor.designation,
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
      background: 'radial-gradient(circle at top, rgba(204, 169, 127, 0.12) 0%, var(--bg-main) 70%)'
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
            color: 'var(--gold)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto var(--space-3) auto'
          }}>
            <BriefcaseIcon size={28} />
          </div>
          <h2 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold-light)', margin: '0 0 4px 0', fontFamily: 'var(--font-heading)' }}>
            Mentor Review Workspace
          </h2>
          <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0 }}>
            {isRegistering ? 'Register your industry mentor credentials' : 'Sign in to audit student diaries and apply digital signatures'}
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
            New Mentor Register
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
            <label className="form-label required">Mentor Full Name</label>
            <input
              type="text"
              className="form-input"
              placeholder="e.g. Dr. Rajesh Deshmukh"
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
              <label className="form-label required">Organization / Company Name</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Nexora Tech Solutions Pvt. Ltd."
                value={organization}
                onChange={(e) => {
                  setOrganization(e.target.value);
                  if (e.target.value.trim()) setError('');
                }}
              />
            </div>
          )}

          {isRegistering && (
            <div className="form-group">
              <label className="form-label">Work Email Address</label>
              <input
                type="email"
                className="form-input"
                placeholder="e.g. mentor@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
            <span>{isRegistering ? 'Register & Access Mentor Workspace' : 'Sign In as Mentor'}</span>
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
            onClick={onSwitchToStudent}
            style={{ color: 'var(--gold)' }}
          >
            Student Sign In →
          </button>
        </div>
      </div>
    </div>
  );
}
