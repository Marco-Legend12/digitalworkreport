import { 
  SparklesIcon, 
  FileTextIcon, 
  ShieldIcon, 
  ClockIcon, 
  CheckCircleIcon, 
  GraduationCapIcon, 
  BriefcaseIcon, 
  ArrowRightIcon 
} from '../components/common/Icons';

export default function Home({ onGoToStudentLogin, onGoToMentorLogin, currentUser, onGoToDashboard, onLogout }) {
  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="home-wrapper" style={{ minHeight: '100vh', background: 'var(--bg-main)', color: 'var(--text-primary)' }}>
      <header className="public-header" style={{
        position: 'sticky',
        top: 0,
        zIndex: 100,
        background: 'rgba(23, 32, 44, 0.95)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid var(--border-subtle)',
        padding: 'var(--space-3) var(--space-8)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', cursor: 'pointer' }} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
          <div className="brand-logo" style={{
            width: '38px',
            height: '38px',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-gold-gradient)',
            color: '#17202C',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 800,
            fontSize: '16px',
            boxShadow: 'var(--shadow-gold)'
          }}>
            MM
          </div>
          <div>
            <span style={{ fontSize: 'var(--text-lg)', fontWeight: 700, color: 'var(--gold-light)', letterSpacing: '0.02em', display: 'block', lineHeight: 1.1 }}>
              MentorMark
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
              Internship Report Management System
            </span>
          </div>
        </div>

        <nav className="header-nav-links" style={{ display: 'flex', gap: 'var(--space-6)', alignItems: 'center' }}>
          <button type="button" onClick={() => scrollToSection('how-it-works')} className="text-btn" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>How It Works</button>
          <button type="button" onClick={() => scrollToSection('features')} className="text-btn" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>Features</button>
          <button type="button" onClick={() => scrollToSection('portals')} className="text-btn" style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>Portals</button>
        </nav>

        <div className="header-cta" style={{ display: 'flex', gap: 'var(--space-3)', alignItems: 'center' }}>
          {currentUser ? (
            <>
              <button
                type="button"
                className="btn btn-gold"
                onClick={onGoToDashboard}
              >
                <span>Resume {currentUser.role === 'mentor' ? 'Mentor' : 'Student'} ({currentUser.name})</span>
                <ArrowRightIcon size={16} />
              </button>
              {onLogout && (
                <button
                  type="button"
                  className="btn btn-outline"
                  style={{ fontSize: 'var(--text-xs)', padding: '8px 12px', color: 'var(--danger)', borderColor: 'var(--danger)' }}
                  onClick={onLogout}
                >
                  Sign Out
                </button>
              )}
            </>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-outline"
                style={{ fontSize: 'var(--text-xs)', padding: '8px 14px' }}
                onClick={onGoToStudentLogin}
              >
                <GraduationCapIcon size={14} />
                <span>Student Login</span>
              </button>
              <button
                type="button"
                className="btn btn-gold"
                style={{ fontSize: 'var(--text-xs)', padding: '8px 14px' }}
                onClick={onGoToMentorLogin}
              >
                <BriefcaseIcon size={14} />
                <span>Mentor Login</span>
              </button>
            </>
          )}
        </div>
      </header>

      <section className="hero-section" style={{
        padding: 'var(--space-16) var(--space-8) var(--space-12) var(--space-8)',
        maxWidth: '1200px',
        margin: '0 auto',
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 'var(--space-6)'
      }}>
        <div className="hero-badge" style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          background: 'rgba(204, 169, 127, 0.12)',
          border: '1px solid var(--gold)',
          color: 'var(--gold-light)',
          padding: '6px 16px',
          borderRadius: 'var(--radius-full)',
          fontSize: 'var(--text-xs)',
          fontWeight: 600,
          letterSpacing: '0.04em'
        }}>
          <SparklesIcon size={14} />
          <span>ADVANCED ACADEMIC INTERNSHIP REPORT SYSTEM</span>
        </div>

        <h1 style={{
          fontSize: 'clamp(2.2rem, 5vw, 3.8rem)',
          fontWeight: 800,
          color: 'var(--text-primary)',
          lineHeight: 1.15,
          fontFamily: 'var(--font-heading)',
          maxWidth: '920px',
          margin: 0
        }}>
          One Academic Platform.<br />
          <span style={{
            background: 'var(--color-gold-gradient)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            Seamless Internship Verification.
          </span>
        </h1>

        <p style={{
          fontSize: 'var(--text-base)',
          color: 'var(--text-secondary)',
          maxWidth: '700px',
          lineHeight: 1.6,
          margin: 0
        }}>
          Manage your monthly internship work reports, generate sequential schedules, resolve mentor corrections in real-time, and obtain verified digital signatures with college-ready A4 documentation.
        </p>

        <div className="hero-cta-buttons" style={{ display: 'flex', gap: 'var(--space-4)', flexWrap: 'wrap', justifyContent: 'center', marginTop: 'var(--space-2)' }}>
          {currentUser ? (
            <button
              type="button"
              className="btn btn-gold btn-lg"
              onClick={onGoToDashboard}
              style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}
            >
              <span>Resume {currentUser.role === 'mentor' ? 'Mentor Workspace' : 'Student Work Diary'} ({currentUser.name})</span>
              <ArrowRightIcon size={16} />
            </button>
          ) : (
            <>
              <button
                type="button"
                className="btn btn-gold btn-lg"
                onClick={onGoToStudentLogin}
                style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}
              >
                <GraduationCapIcon size={18} />
                <span>Student Portal Entry</span>
                <ArrowRightIcon size={16} />
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={onGoToMentorLogin}
                style={{ padding: '12px 28px', fontSize: 'var(--text-base)' }}
              >
                <BriefcaseIcon size={18} />
                <span>Industry Mentor Access</span>
              </button>
            </>
          )}
        </div>

        <div className="hero-metrics-strip" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: 'var(--space-4)',
          width: '100%',
          marginTop: 'var(--space-8)'
        }}>
          <div className="metric-box card" style={{ padding: 'var(--space-4)', textAlign: 'left', background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>100%</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Paperless Workflow</div>
          </div>
          <div className="metric-box card" style={{ padding: 'var(--space-4)', textAlign: 'left', background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ color: 'var(--gold-light)', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>1-Click</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Schedule Generator</div>
          </div>
          <div className="metric-box card" style={{ padding: 'var(--space-4)', textAlign: 'left', background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ color: 'var(--gold)', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>HTML5</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Canvas Digital Signature</div>
          </div>
          <div className="metric-box card" style={{ padding: 'var(--space-4)', textAlign: 'left', background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)' }}>
            <div style={{ color: 'var(--gold-light)', fontWeight: 700, fontSize: 'var(--text-2xl)' }}>ISO A4</div>
            <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>College Print Ready</div>
          </div>
        </div>
      </section>

      <section id="how-it-works" style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: 'var(--space-12) var(--space-8)',
        borderTop: '1px solid var(--border-subtle)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Step-By-Step Workflow</span>
          <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold-light)', margin: '4px 0 var(--space-2) 0' }}>
            How MentorMark Works
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
            A smooth, structured journey from day-one internship tasks to verified college sign-off.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 'var(--space-5)' }}>
          <div className="card" style={{ background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)', padding: 'var(--space-5)' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(204, 169, 127, 0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginBottom: 'var(--space-3)' }}>1</div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Log Daily Work</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Enter daily activities using customized 5, 6, or 7-day work policies. Auto-generate sequential calendar dates in 1-click.
            </p>
          </div>

          <div className="card" style={{ background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)', padding: 'var(--space-5)' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(204, 169, 127, 0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginBottom: 'var(--space-3)' }}>2</div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Auto-Save & Validation</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Your draft saves automatically with instant recovery. Real-time form validation ensures all required academic details are complete.
            </p>
          </div>

          <div className="card" style={{ background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)', padding: 'var(--space-5)' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(204, 169, 127, 0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginBottom: 'var(--space-3)' }}>3</div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Mentor Audit & Revisions</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Your industry mentor audits the daily logs. If revisions are needed, feedback is sent directly for instant correction and resubmission.
            </p>
          </div>

          <div className="card" style={{ background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)', padding: 'var(--space-5)' }}>
            <div style={{ width: '38px', height: '38px', borderRadius: '50%', background: 'rgba(204, 169, 127, 0.15)', color: 'var(--gold)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, marginBottom: 'var(--space-3)' }}>4</div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: '0 0 6px 0' }}>Digital Sign & Print</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0, lineHeight: 1.5 }}>
              Mentors apply an electronic canvas signature. Export the clean, formal university-format report in crisp black-and-white ISO A4 print.
            </p>
          </div>
        </div>
      </section>

      <section id="features" style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: 'var(--space-12) var(--space-8)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold-light)', margin: '0 0 var(--space-2) 0' }}>
            Built for Academic Excellence
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Comprehensive tools designed specifically for engineering and computer science students.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 'var(--space-5)' }}>
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div className="stat-icon-wrapper">
              <FileTextIcon size={22} />
            </div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: 0 }}>Day-Wise Work Logging</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Record daily activities, learning notes, and project milestones with custom 5-day, 6-day, or 7-day schedule patterns.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div className="stat-icon-wrapper">
              <SparklesIcon size={22} />
            </div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: 0 }}>Auto-Save & Draft Recovery</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Never lose your inputs. Intelligent debounce auto-saves your progress to persistent storage with instant recovery.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div className="stat-icon-wrapper">
              <ClockIcon size={22} />
            </div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: 0 }}>Report Activity Timeline</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Full audit trail recording creation, updates, submissions, mentor correction requests, and final sign-offs.
            </p>
          </div>

          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <div className="stat-icon-wrapper">
              <ShieldIcon size={22} />
            </div>
            <h3 style={{ fontSize: 'var(--text-base)', color: 'var(--text-primary)', margin: 0 }}>Mentor Review & Sign-Off</h3>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', lineHeight: 1.6, margin: 0 }}>
              Mentors audit daily entries, request detailed revisions, approve reports, and draw digital canvas signatures.
            </p>
          </div>
        </div>
      </section>

      <section id="portals" style={{
        maxWidth: '1200px',
        margin: '0 auto',
        padding: 'var(--space-12) var(--space-8)'
      }}>
        <div style={{ textAlign: 'center', marginBottom: 'var(--space-8)' }}>
          <h2 style={{ fontSize: 'var(--text-2xl)', color: 'var(--gold-light)', margin: '0 0 var(--space-2) 0' }}>
            Two Independent Portals
          </h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-sm)', margin: 0 }}>
            Dedicated workflows tailored for students and industry mentors.
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 'var(--space-6)' }}>
          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--card-bg) 0%, var(--card-secondary) 100%)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 'var(--space-4)'
          }}>
            <div>
              <span className="badge badge-draft" style={{ marginBottom: 'var(--space-2)' }}>Student Experience</span>
              <h3 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold-light)', margin: '4px 0 var(--space-2) 0' }}>
                Student Intern Portal
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                Focus entirely on logging tasks, auto-generating schedules, tracking submission status, and downloading official prints.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--text-xs)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Auto-Save & draft recovery</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> 1-Click calendar schedule generator</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Real-time form validation feedback</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Mentor feedback alert banner & resubmission</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> University-format clean A4 printing</li>
              </ul>
            </div>
            <button
              type="button"
              className="btn btn-gold"
              onClick={onGoToStudentLogin}
              style={{ width: '100%', marginTop: 'var(--space-4)' }}
            >
              <GraduationCapIcon size={16} />
              <span>Enter Student Portal</span>
            </button>
          </div>

          <div className="card" style={{
            background: 'linear-gradient(135deg, var(--card-bg) 0%, rgba(204, 169, 127, 0.12) 100%)',
            border: '1px solid var(--border-subtle)',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            gap: 'var(--space-4)'
          }}>
            <div>
              <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Industry Guide</span>
              <h3 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold)', margin: '4px 0 var(--space-2) 0' }}>
                Mentor & Guide Portal
              </h3>
              <p style={{ fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', marginBottom: 'var(--space-4)' }}>
                Inspect student submissions, review daily diaries, request corrections with feedback notes, approve reports, and sign electronically.
              </p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0, display: 'flex', flexDirection: 'column', gap: '8px', fontSize: 'var(--text-xs)' }}>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Academic Analytics Dashboard</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Status distribution & monthly charts</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Student search, filter pills, and sorting</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> Revision request modal with guidance notes</li>
                <li style={{ display: 'flex', alignItems: 'center', gap: '8px' }}><CheckCircleIcon size={14} className="text-success" /> HTML5 touch/mouse canvas digital signature</li>
              </ul>
            </div>
            <button
              type="button"
              className="btn btn-outline"
              onClick={onGoToMentorLogin}
              style={{ width: '100%', marginTop: 'var(--space-4)' }}
            >
              <BriefcaseIcon size={16} />
              <span>Enter Mentor Portal</span>
            </button>
          </div>
        </div>
      </section>

      <footer className="public-footer" style={{
        borderTop: '1px solid var(--border-subtle)',
        padding: 'var(--space-8)',
        background: 'var(--sidebar-bg)',
        textAlign: 'center',
        marginTop: 'var(--space-12)'
      }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <strong style={{ color: 'var(--gold-light)' }}>MentorMark</strong>
            <span style={{ color: 'var(--text-secondary)', fontSize: 'var(--text-xs)' }}>— Academic Student Internship Report Management System</span>
          </div>
          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
            Cohort Term 2026–2027 • Built with React & Navy Slate Gold Architecture
          </div>
        </div>
      </footer>
    </div>
  );
}
