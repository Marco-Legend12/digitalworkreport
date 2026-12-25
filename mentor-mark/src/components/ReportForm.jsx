import { useState } from "react";
import { generateSchedule, calculateEndDate, DEFAULT_FORMAT_CONFIG } from "../utils/storage";
import { saveTemplateFileToDb } from "../utils/fileStorage";
import { useReportValidation } from "../hooks/useReportValidation";
import FormError from "./common/FormError";
import ValidationSummary from "./common/ValidationSummary";
import { 
  SparklesIcon, 
  PlusIcon, 
  Trash2Icon, 
  ChevronDownIcon, 
  ChevronRightIcon, 
  CheckCircleIcon, 
  SaveIcon, 
  SendIcon,
  AlertTriangleIcon,
  FileTextIcon,
  UploadIcon,
  DownloadIcon
} from "./common/Icons";

const QUICK_TASK_PRESETS = [
  "Learned HTML5 semantic tags, lists, forms, and tables structure.",
  "Practiced CSS box model, colors, typography, and flexbox layout.",
  "Designed responsive mobile navigation and media queries using CSS.",
  "Learned JavaScript variables, loops, conditional statements, and functions.",
  "Practiced JavaScript DOM manipulation and button click event handling.",
  "Started learning React: set up Vite, JSX basics, and components (in progress)."
];

export default function ReportForm({
  report,
  onChange,
  onSaveDraft,
  onSubmitReport,
  isLocked = false,
  onResetApproval = null,
  onNavigateToPreview = null
}) {
  const [expandedWeeks, setExpandedWeeks] = useState({ 1: true });
  const [genWeeksCount, setGenWeeksCount] = useState(4);
  const [hasUnlocked, setHasUnlocked] = useState(false);

  const {
    summary,
    handleBlur,
    getFieldError,
    triggerValidation
  } = useReportValidation(report);

  const ensureUnlocked = () => {
    if (isLocked && !hasUnlocked) {
      setHasUnlocked(true);
      if (onResetApproval) onResetApproval();
    }
  };

  const handleFieldChange = (field, value) => {
    ensureUnlocked();

    const updated = { ...report, [field]: value };
    if (field === 'startDate' && value && (!report.endDate || report.endDate < value)) {
      const weeksCount = report.weeks?.length || 4;
      updated.endDate = calculateEndDate(value, weeksCount);
    }

    onChange(updated);
  };

  const toggleWeekAccordion = (weekNumber) => {
    setExpandedWeeks(prev => ({
      ...prev,
      [weekNumber]: !prev[weekNumber]
    }));
  };

  const expandAllWeeks = () => {
    const all = {};
    (report.weeks || []).forEach(w => { all[w.weekNumber] = true; });
    setExpandedWeeks(all);
  };

  const collapseAllWeeks = () => {
    setExpandedWeeks({});
  };

  const handleAutoGenerateSchedule = () => {
    if (!report.startDate) {
      alert("Please select a Month / Period Start Date in Section 2 first!");
      return;
    }

    if (report.weeks && report.weeks.length > 0) {
      const confirmGen = window.confirm(
        `Auto-generate ${genWeeksCount} weeks with ${report.scheduleType === '6_days' ? '6 days (Mon-Sat)' : (report.scheduleType === '7_days' ? '7 days' : '5 days (Mon-Fri)')}? This will automatically populate all sequential calendar dates!`
      );
      if (!confirmGen) return;
    }

    ensureUnlocked();

    const newWeeks = generateSchedule(
      report.startDate,
      Number(genWeeksCount),
      report.scheduleType || '5_days'
    );

    const calculatedEnd = calculateEndDate(report.startDate, Number(genWeeksCount));

    onChange({
      ...report,
      endDate: calculatedEnd || report.endDate,
      weeks: newWeeks
    });

    setExpandedWeeks({ 1: true, 2: true });
  };

  const handleDayChange = (weekId, dayId, field, value) => {
    ensureUnlocked();

    const updatedWeeks = (report.weeks || []).map(week => {
      if (week.id !== weekId) return week;
      const updatedDays = (week.days || []).map(day => {
        if (day.id === dayId) {
          return { ...day, [field]: value };
        }
        return day;
      });
      return { ...week, days: updatedDays };
    });

    onChange({ ...report, weeks: updatedWeeks });
  };

  const handleMarkWeekCompleted = (weekId) => {
    ensureUnlocked();

    const updatedWeeks = (report.weeks || []).map(week => {
      if (week.id !== weekId) return week;
      const updatedDays = (week.days || []).map(day => ({
        ...day,
        status: 'Completed'
      }));
      return { ...week, days: updatedDays };
    });

    onChange({ ...report, weeks: updatedWeeks });
  };

  const handleApplyPreset = (weekId, dayId, text) => {
    if (!text) return;
    handleDayChange(weekId, dayId, 'taskDescription', text);
  };

  const handleAddWeek = () => {
    ensureUnlocked();

    const nextWeekNum = (report.weeks?.length || 0) + 1;
    const daysPerWeek = report.scheduleType === '7_days' ? 7 : (report.scheduleType === '6_days' ? 6 : 5);
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

    const newDays = Array.from({ length: daysPerWeek }).map((_, idx) => ({
      id: `d_${nextWeekNum}_${idx + 1}_${Date.now()}`,
      dayNumber: idx + 1,
      dayName: dayNames[idx] || `Day ${idx + 1}`,
      date: '',
      taskDescription: '',
      status: 'In Progress'
    }));

    const newWeek = {
      id: `week_${nextWeekNum}`,
      weekNumber: nextWeekNum,
      startDate: '',
      endDate: '',
      days: newDays
    };

    onChange({
      ...report,
      weeks: [...(report.weeks || []), newWeek]
    });

    setExpandedWeeks(prev => ({ ...prev, [nextWeekNum]: true }));
  };

  const handleDeleteWeek = (weekId) => {
    if ((report.weeks || []).length <= 1) {
      alert("A report must contain at least one week.");
      return;
    }

    ensureUnlocked();

    const updatedWeeks = (report.weeks || [])
      .filter(w => w.id !== weekId)
      .map((w, index) => ({
        ...w,
        weekNumber: index + 1
      }));

    onChange({ ...report, weeks: updatedWeeks });
  };

  const handleAddDayToWeek = (weekId) => {
    ensureUnlocked();

    const updatedWeeks = (report.weeks || []).map(week => {
      if (week.id !== weekId) return week;
      const nextDayNum = (week.days?.length || 0) + 1;
      const newDay = {
        id: `d_${week.weekNumber}_${nextDayNum}_${Date.now()}`,
        dayNumber: nextDayNum,
        dayName: `Day ${nextDayNum}`,
        date: '',
        taskDescription: '',
        status: 'In Progress'
      };
      return { ...week, days: [...(week.days || []), newDay] };
    });

    onChange({ ...report, weeks: updatedWeeks });
  };

  const handleDeleteDay = (weekId, dayId) => {
    ensureUnlocked();

    const updatedWeeks = (report.weeks || []).map(week => {
      if (week.id !== weekId) return week;
      if ((week.days || []).length <= 1) {
        alert("Each week must have at least one day.");
        return week;
      }
      const updatedDays = (week.days || [])
        .filter(d => d.id !== dayId)
        .map((d, index) => ({
          ...d,
          dayNumber: index + 1
        }));
      return { ...week, days: updatedDays };
    });

    onChange({ ...report, weeks: updatedWeeks });
  };

  const handleDocxUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target.result;
      const fileKey = `tpl_${report.id || 'draft'}_${Date.now()}`;
      saveTemplateFileToDb(fileKey, dataUrl);

      const fileData = {
        name: file.name,
        size: (file.size / 1024).toFixed(1) + ' KB',
        type: file.type || 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        fileKey,
        dataUrl,
        uploadedAt: new Date().toLocaleDateString()
      };

      const prevConfig = report.customFormatConfig || DEFAULT_FORMAT_CONFIG;
      const updatedConfig = {
        ...prevConfig,
        collegeTemplateFile: fileData,
        institutionName: prevConfig.institutionName === DEFAULT_FORMAT_CONFIG.institutionName 
          ? file.name.replace(/\.[^/.]+$/, "").replace(/[_-]/g, " ").toUpperCase() 
          : prevConfig.institutionName
      };

      onChange({
        ...report,
        formatMode: 'custom',
        customFormatConfig: updatedConfig
      });
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveDocx = () => {
    const prevConfig = report.customFormatConfig || DEFAULT_FORMAT_CONFIG;
    onChange({
      ...report,
      customFormatConfig: {
        ...prevConfig,
        collegeTemplateFile: null
      }
    });
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    const isValid = triggerValidation();
    if (!isValid) return;
    onSubmitReport();
  };

  return (
    <div className="report-form-container">
      {report.workflowStatus === 'Correction Requested' && (
        <div className="alert-banner warning" style={{ marginBottom: 'var(--space-6)' }}>
          <div className="alert-icon">
            <AlertTriangleIcon size={24} />
          </div>
          <div className="alert-content">
            <h4 className="alert-title">Mentor Requested Corrections</h4>
            <p className="alert-text">
              {report.correctionNote ? `"${report.correctionNote}"` : "Please review and update your task descriptions as discussed with your mentor."}
            </p>
          </div>
        </div>
      )}

      {isLocked && !hasUnlocked && (
        <div className="alert-banner info" style={{ marginBottom: 'var(--space-6)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-3)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div className="alert-icon">
              <CheckCircleIcon size={24} />
            </div>
            <div className="alert-content">
              <h4 className="alert-title">Report Status: {report.workflowStatus}</h4>
              <p className="alert-text">
                This report is currently under review or signed. Click unlock to make edits and return it to Draft status.
              </p>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-gold"
            onClick={ensureUnlocked}
          >
            Unlock & Edit Report
          </button>
        </div>
      )}

      <section className="form-section card" style={{
        marginBottom: 'var(--space-6)',
        border: '1px solid var(--border-color)',
        background: 'var(--card-secondary)'
      }}>
        <div className="card-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
          <div>
            <span className="badge badge-submitted" style={{ marginBottom: '4px' }}>Step 1: Choose Before Filling</span>
            <h3 className="card-title" style={{ fontSize: 'var(--text-lg)', color: 'var(--gold-light)', margin: 0 }}>
              Work Report Format Template
            </h3>
            <p style={{ margin: '4px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Choose your format upfront. Your daily tasks and mentor signatures will render directly in this layout.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {onNavigateToPreview && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={onNavigateToPreview}
                title="Preview report format in authentic A4 / Word view"
              >
                <span>Preview Format</span>
              </button>
            )}
            <span className={`badge ${report.formatMode === 'custom' ? 'badge-signed' : 'badge-submitted'}`}>
              Active: {report.formatMode === 'custom' ? 'Custom College Document (.docx)' : 'Website Default Format'}
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginTop: 'var(--space-4)' }}>
          {/* Default Option Card */}
          <div
            onClick={() => {
              if (isLocked) return;
              onChange({
                ...report,
                formatMode: 'default'
              });
            }}
            style={{
              cursor: isLocked ? 'not-allowed' : 'pointer',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: report.formatMode !== 'custom' ? '2px solid var(--gold)' : '1px solid var(--border-subtle)',
              background: report.formatMode !== 'custom' ? 'rgba(204, 169, 127, 0.12)' : 'var(--card-bg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}
          >
            <input
              type="radio"
              name="reportFormatChoice"
              checked={report.formatMode !== 'custom'}
              onChange={() => onChange({ ...report, formatMode: 'default' })}
              disabled={isLocked}
              style={{ marginTop: '3px', accentColor: 'var(--gold)' }}
            />
            <div>
              <strong style={{ color: report.formatMode !== 'custom' ? 'var(--gold-light)' : 'var(--text-primary)', fontSize: '14px', display: 'block' }}>
                ✓ Website Default University Format
              </strong>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px', lineHeight: 1.4 }}>
                Standard academic Department Header with 4-Week day-wise continuous progress table and formal 3-signatory authorization block.
              </span>
            </div>
          </div>

          {/* Custom Option Card */}
          <div
            onClick={() => {
              if (isLocked) return;
              onChange({
                ...report,
                formatMode: 'custom'
              });
            }}
            style={{
              cursor: isLocked ? 'not-allowed' : 'pointer',
              padding: '16px',
              borderRadius: 'var(--radius-md)',
              border: report.formatMode === 'custom' ? '2px solid var(--gold)' : '1px solid var(--border-subtle)',
              background: report.formatMode === 'custom' ? 'rgba(204, 169, 127, 0.12)' : 'var(--card-bg)',
              transition: 'all 0.2s ease',
              display: 'flex',
              alignItems: 'flex-start',
              gap: '12px'
            }}
          >
            <input
              type="radio"
              name="reportFormatChoice"
              checked={report.formatMode === 'custom'}
              onChange={() => onChange({ ...report, formatMode: 'custom' })}
              disabled={isLocked}
              style={{ marginTop: '3px', accentColor: 'var(--gold)' }}
            />
            <div>
              <strong style={{ color: report.formatMode === 'custom' ? 'var(--gold-light)' : 'var(--text-primary)', fontSize: '14px', display: 'block' }}>
                ⚙️ Custom College Word Document (.docx)
              </strong>
              <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '4px', lineHeight: 1.4 }}>
                Upload your college's specific Word document template. Your diary entries and mentor signature will be rendered directly into your college format.
              </span>
            </div>
          </div>
        </div>

        {/* Custom Configuration & File Upload if Custom Format Selected */}
        {report.formatMode === 'custom' && (
          <div style={{
            marginTop: 'var(--space-4)',
            padding: '16px',
            background: 'var(--card-bg)',
            border: '1px solid var(--border-color)',
            borderRadius: 'var(--radius-md)',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px'
          }}>
            <div style={{
              border: '1px dashed var(--gold)',
              borderRadius: 'var(--radius-sm)',
              padding: '16px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '12px'
            }}>
              <div>
                <strong style={{ fontSize: '13px', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <UploadIcon size={16} />
                  <span>Upload Your College Word Template (.docx)</span>
                </strong>
                <span style={{ fontSize: '12px', color: 'var(--text-secondary)', display: 'block', marginTop: '2px' }}>
                  Attach your college's Word format so the output renders in your exact college layout.
                </span>
                <div style={{ marginTop: '8px', display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
                  <a
                    href="/templates/Official_College_Internship_Template.docx"
                    download="Official_College_Internship_Template.docx"
                    className="btn btn-outline btn-sm"
                    style={{ fontSize: '11px', padding: '5px 10px', textDecoration: 'none' }}
                  >
                    <DownloadIcon size={13} />
                    <span>Download Ready-Made Sample College Template (.docx)</span>
                  </a>
                </div>
              </div>

              <div>
                <label className="btn btn-gold btn-sm" style={{ cursor: isLocked ? 'not-allowed' : 'pointer' }}>
                  <span>{report.customFormatConfig?.collegeTemplateFile ? 'Replace .docx File' : 'Browse & Upload .docx'}</span>
                  <input
                    type="file"
                    accept=".docx,.doc"
                    disabled={isLocked}
                    onChange={handleDocxUpload}
                    style={{ display: 'none' }}
                  />
                </label>
              </div>
            </div>

            {report.customFormatConfig?.collegeTemplateFile && (
              <div style={{
                background: 'rgba(204, 169, 127, 0.08)',
                border: '1px solid var(--gold)',
                borderRadius: 'var(--radius-sm)',
                padding: '10px 14px',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileTextIcon size={20} className="text-gold" />
                  <div>
                    <strong style={{ fontSize: '13px', color: 'var(--gold-light)', display: 'block' }}>
                      ✓ {report.customFormatConfig.collegeTemplateFile.name}
                    </strong>
                    <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                      {report.customFormatConfig.collegeTemplateFile.size} • Attached as your official report template
                    </span>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-outline btn-sm"
                    style={{ color: 'var(--danger)', borderColor: 'var(--danger)', fontSize: '11px' }}
                    onClick={handleRemoveDocx}
                    disabled={isLocked}
                  >
                    Remove
                  </button>
                </div>
              </div>
            )}

            <div className="form-row">
              <div className="form-group">
                <label className="form-label">College / University Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={report.customFormatConfig?.institutionName || ''}
                  onChange={(e) => {
                    onChange({
                      ...report,
                      customFormatConfig: {
                        ...(report.customFormatConfig || DEFAULT_FORMAT_CONFIG),
                        institutionName: e.target.value
                      }
                    });
                  }}
                  disabled={isLocked}
                  placeholder="e.g. UKA TARASADIA UNIVERSITY"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Report Document Title</label>
                <input
                  type="text"
                  className="form-input"
                  value={report.customFormatConfig?.mainTitle || ''}
                  onChange={(e) => {
                    onChange({
                      ...report,
                      customFormatConfig: {
                        ...(report.customFormatConfig || DEFAULT_FORMAT_CONFIG),
                        mainTitle: e.target.value
                      }
                    });
                  }}
                  disabled={isLocked}
                  placeholder="e.g. INTERNSHIP WORK REPORT"
                />
              </div>
            </div>
          </div>
        )}
      </section>

      <form onSubmit={handleFormSubmit} className="student-form-grid">
        <section className="form-section card">
          <div className="card-header">
            <h3 className="card-title">1. Student & Academic Information</h3>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Student Full Name</label>
              <input
                type="text"
                className={`form-input ${getFieldError('studentName') ? 'input-error' : ''}`}
                placeholder="e.g. Aarav Sharma"
                value={report.studentName || ''}
                onChange={(e) => handleFieldChange('studentName', e.target.value)}
                onBlur={() => handleBlur('studentName')}
              />
              <FormError error={getFieldError('studentName')} />
            </div>

            <div className="form-group">
              <label className="form-label required">Enrollment / Roll No.</label>
              <input
                type="text"
                className={`form-input ${getFieldError('enrollmentNumber') ? 'input-error' : ''}`}
                placeholder="e.g. EN2024CS0892"
                value={report.enrollmentNumber || ''}
                onChange={(e) => handleFieldChange('enrollmentNumber', e.target.value)}
                onBlur={() => handleBlur('enrollmentNumber')}
              />
              <FormError error={getFieldError('enrollmentNumber')} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Degree / Course Program</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. B.Tech Computer Science & Engineering"
                value={report.course || ''}
                onChange={(e) => handleFieldChange('course', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Learning Technology / Stack</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. HTML, CSS, JavaScript & React (In Progress)"
                value={report.technology || ''}
                onChange={(e) => handleFieldChange('technology', e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="form-section card">
          <div className="card-header">
            <h3 className="card-title">2. Organization & Mentorship Details</h3>
          </div>
          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Company / Organization Name</label>
              <input
                type="text"
                className={`form-input ${getFieldError('companyName') ? 'input-error' : ''}`}
                placeholder="e.g. Nexora Tech Solutions Pvt. Ltd."
                value={report.companyName || ''}
                onChange={(e) => handleFieldChange('companyName', e.target.value)}
                onBlur={() => handleBlur('companyName')}
              />
              <FormError error={getFieldError('companyName')} />
            </div>

            <div className="form-group">
              <label className="form-label required">External Industry Mentor</label>
              <input
                type="text"
                className={`form-input ${getFieldError('externalMentorName') ? 'input-error' : ''}`}
                placeholder="e.g. Dr. Rajesh Deshmukh"
                value={report.externalMentorName || ''}
                onChange={(e) => handleFieldChange('externalMentorName', e.target.value)}
                onBlur={() => handleBlur('externalMentorName')}
              />
              <FormError error={getFieldError('externalMentorName')} />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Internal College Guide / Faculty</label>
              <input
                type="text"
                className={`form-input ${getFieldError('internalGuideName') ? 'input-error' : ''}`}
                placeholder="e.g. Prof. Anjali Verma"
                value={report.internalGuideName || ''}
                onChange={(e) => handleFieldChange('internalGuideName', e.target.value)}
                onBlur={() => handleBlur('internalGuideName')}
              />
              <FormError error={getFieldError('internalGuideName')} />
            </div>

            <div className="form-group">
              <label className="form-label">Report Period Label</label>
              <input
                type="text"
                className="form-input"
                placeholder="e.g. Month 1 (May 2026)"
                value={report.reportMonth || ''}
                onChange={(e) => handleFieldChange('reportMonth', e.target.value)}
              />
            </div>
          </div>
        </section>

        <section className="form-section card">
          <div className="card-header">
            <h3 className="card-title">3. Duration & Schedule Generator</h3>
            <span className="badge badge-draft">Ongoing through May 2027</span>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label required">Period Start Date</label>
              <input
                type="date"
                className={`form-input ${getFieldError('startDate') ? 'input-error' : ''}`}
                value={report.startDate || ''}
                onChange={(e) => handleFieldChange('startDate', e.target.value)}
                onBlur={() => handleBlur('startDate')}
              />
              <FormError error={getFieldError('startDate')} />
            </div>

            <div className="form-group">
              <label className="form-label">Period End Date (or Ongoing)</label>
              <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                <input
                  type="date"
                  className={`form-input ${getFieldError('endDate') ? 'input-error' : ''}`}
                  value={report.endDate || ''}
                  disabled={report.isOngoing}
                  onChange={(e) => handleFieldChange('endDate', e.target.value)}
                  onBlur={() => handleBlur('endDate')}
                />
                <label className="checkbox-label" style={{ whiteSpace: 'nowrap', cursor: 'pointer', fontSize: 'var(--text-xs)' }}>
                  <input
                    type="checkbox"
                    checked={report.isOngoing ?? true}
                    onChange={(e) => handleFieldChange('isOngoing', e.target.checked)}
                  />
                  <span>Ongoing (May 2027)</span>
                </label>
              </div>
              <FormError error={getFieldError('endDate')} />
            </div>
          </div>

          <div className="schedule-generator-bar" style={{
            background: 'var(--card-secondary)',
            padding: 'var(--space-4)',
            borderRadius: 'var(--radius-md)',
            marginTop: 'var(--space-4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 'var(--space-3)',
            border: '1px solid var(--border-subtle)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
              <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600, color: 'var(--gold-light)' }}>
                Work Pattern:
              </span>
              <select
                className="form-select"
                style={{ width: 'auto', padding: '6px 12px' }}
                value={report.scheduleType || '5_days'}
                onChange={(e) => handleFieldChange('scheduleType', e.target.value)}
              >
                <option value="5_days">5 Days/Week (Mon - Fri, No Weekends)</option>
                <option value="6_days">6 Days/Week (Mon - Sat)</option>
                <option value="7_days">7 Days/Week (All Days)</option>
              </select>

              <select
                className="form-select"
                style={{ width: 'auto', padding: '6px 12px' }}
                value={genWeeksCount}
                onChange={(e) => setGenWeeksCount(Number(e.target.value))}
              >
                <option value={1}>1 Week (5-7 Days)</option>
                <option value={2}>2 Weeks (10-14 Days)</option>
                <option value={3}>3 Weeks (15-21 Days)</option>
                <option value={4}>4 Weeks (Full Month)</option>
              </select>
            </div>

            <button
              type="button"
              className="btn btn-gold"
              onClick={handleAutoGenerateSchedule}
            >
              <SparklesIcon size={16} />
              <span>1-Click Generate Schedule</span>
            </button>
          </div>
        </section>

        <section className="form-section card">
          <div className="card-header">
            <div className="header-left">
              <h3 className="card-title">4. Day-Wise Work Diary</h3>
              <span className="badge badge-draft">
                {(report.weeks || []).length} Weeks Total
              </span>
            </div>

            <div className="header-right" style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '4px 10px', fontSize: 'var(--text-xs)' }}
                onClick={expandAllWeeks}
              >
                Expand All
              </button>
              <button
                type="button"
                className="btn btn-ghost"
                style={{ padding: '4px 10px', fontSize: 'var(--text-xs)' }}
                onClick={collapseAllWeeks}
              >
                Collapse All
              </button>
              <button
                type="button"
                className="btn btn-outline"
                style={{ padding: '4px 10px', fontSize: 'var(--text-xs)' }}
                onClick={handleAddWeek}
              >
                <PlusIcon size={14} />
                <span>Add Week</span>
              </button>
            </div>
          </div>

          <div className="weeks-list" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
            {(report.weeks || []).map((week) => {
              const isExpanded = !!expandedWeeks[week.weekNumber];
              return (
                <div key={week.id} className="week-accordion card" style={{ background: 'var(--card-secondary)', border: '1px solid var(--border-subtle)' }}>
                  <div
                    className="week-accordion-header"
                    onClick={() => toggleWeekAccordion(week.weekNumber)}
                    style={{
                      padding: 'var(--space-4)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      cursor: 'pointer'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                      {isExpanded ? <ChevronDownIcon size={18} /> : <ChevronRightIcon size={18} />}
                      <h4 style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--gold-light)' }}>
                        Week {week.weekNumber}
                      </h4>
                      {week.startDate && week.endDate && (
                        <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                          ({week.startDate} to {week.endDate})
                        </span>
                      )}
                      <span className="badge badge-draft">
                        {(week.days || []).length} Days
                      </span>
                    </div>

                    <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }} onClick={(e) => e.stopPropagation()}>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                        onClick={() => handleMarkWeekCompleted(week.id)}
                        title="Mark all days in week completed"
                      >
                        ✓ Mark All Completed
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                        onClick={() => handleAddDayToWeek(week.id)}
                        title="Add an extra day to this week"
                      >
                        + Day
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost-danger"
                        style={{ padding: '4px 8px', fontSize: '11px', color: 'var(--danger)' }}
                        onClick={() => handleDeleteWeek(week.id)}
                        title="Delete entire week"
                      >
                        <Trash2Icon size={14} />
                      </button>
                    </div>
                  </div>

                  {isExpanded && (
                    <div className="week-days-table" style={{ padding: '0 var(--space-4) var(--space-4) var(--space-4)' }}>
                      <div className="days-stack" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
                        {(week.days || []).map((day) => (
                          <div 
                            key={day.id} 
                            className="day-card-row"
                            style={{
                              background: 'var(--card-bg)',
                              border: '1px solid var(--border-subtle)',
                              borderRadius: 'var(--radius-md)',
                              padding: 'var(--space-3)',
                              display: 'flex',
                              flexDirection: 'column',
                              gap: 'var(--space-2)'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 'var(--space-2)' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
                                <span style={{ fontWeight: 600, color: 'var(--gold)', fontSize: 'var(--text-sm)' }}>
                                  Day {day.dayNumber} ({day.dayName})
                                </span>
                                <input
                                  type="date"
                                  className="form-input"
                                  style={{ width: 'auto', padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                                  value={day.date || ''}
                                  onChange={(e) => handleDayChange(week.id, day.id, 'date', e.target.value)}
                                />
                              </div>

                              <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
                                <select
                                  className="form-select"
                                  style={{ width: 'auto', padding: '4px 8px', fontSize: 'var(--text-xs)' }}
                                  value={day.status || 'In Progress'}
                                  onChange={(e) => handleDayChange(week.id, day.id, 'status', e.target.value)}
                                >
                                  <option value="Completed">Completed</option>
                                  <option value="In Progress">In Progress</option>
                                  <option value="Reviewed">Reviewed</option>
                                </select>
                                <button
                                  type="button"
                                  className="icon-btn"
                                  style={{ width: '28px', height: '28px', color: 'var(--danger)' }}
                                  onClick={() => handleDeleteDay(week.id, day.id)}
                                  title="Delete Day"
                                >
                                  <Trash2Icon size={13} />
                                </button>
                              </div>
                            </div>

                            <textarea
                              className="form-input"
                              rows={2}
                              placeholder="Describe your learning activities, concepts covered, and coding exercises practiced..."
                              value={day.taskDescription || ''}
                              onChange={(e) => handleDayChange(week.id, day.id, 'taskDescription', e.target.value)}
                              style={{ width: '100%', resize: 'vertical', fontSize: 'var(--text-xs)' }}
                            />

                            <div className="quick-presets" style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                              <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>Quick fill:</span>
                              {QUICK_TASK_PRESETS.map((preset, pIdx) => (
                                <button
                                  key={pIdx}
                                  type="button"
                                  className="filter-pill"
                                  style={{ fontSize: '10px', padding: '2px 8px' }}
                                  onClick={() => handleApplyPreset(week.id, day.id, preset)}
                                >
                                  {preset.substring(0, 32)}...
                                </button>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <ValidationSummary summary={summary} />

        <div className="form-actions-bar" style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 'var(--space-4)',
          marginTop: 'var(--space-6)',
          paddingTop: 'var(--space-4)',
          borderTop: '1px solid var(--border-subtle)'
        }}>
          <button
            type="button"
            className="btn btn-outline"
            onClick={onSaveDraft}
          >
            <SaveIcon size={16} />
            <span>Save Draft</span>
          </button>

          <button
            type="submit"
            className="btn btn-gold"
          >
            <SendIcon size={16} />
            <span>{report.workflowStatus === 'Correction Requested' ? 'Resubmit Report to Mentor' : 'Submit for Verification'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
