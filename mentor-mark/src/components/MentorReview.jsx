import { useState } from "react";
import SignaturePad from "./SignaturePad";
import { formatDate } from "../utils/signature";
import { mergeDocxTemplate, downloadDocx } from "../utils/docxEngine.js";
import { resolveTemplateDataUrl } from "../utils/fileStorage";
import { 
  CheckCircleIcon, 
  AlertTriangleIcon, 
  ClockIcon, 
  EditIcon, 
  ShieldIcon, 
  XIcon,
  DownloadIcon,
  FileTextIcon
} from "./common/Icons";

export default function MentorReview({
  report,
  onRequestCorrection,
  onApproveReport,
  onSaveSignature,
  onClearSignature
}) {
  const [correctionInput, setCorrectionInput] = useState("");
  const [showCorrectionModal, setShowCorrectionModal] = useState(false);
  const [correctionError, setCorrectionError] = useState("");

  const handleCorrectionSubmit = (e) => {
    e.preventDefault();
    if (!correctionInput.trim()) {
      setCorrectionError("Please provide a specific correction note or reason for the student.");
      return;
    }
    setCorrectionError("");
    onRequestCorrection(correctionInput.trim());
    setShowCorrectionModal(false);
    setCorrectionInput("");
  };

  const totalDays = (report.weeks || []).reduce((acc, w) => acc + (w.days?.length || 0), 0);
  const completedDays = (report.weeks || []).reduce(
    (acc, w) => acc + (w.days || []).filter(d => d.status === 'Completed').length,
    0
  );

  return (
    <div className="mentor-container">
      <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
        <div>
          <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Mentor Review Portal</span>
          <h2 style={{ margin: '4px 0', fontSize: 'var(--text-xl)', color: 'var(--gold-light)' }}>
            Internship Work Evaluation & Verification
          </h2>
          <p style={{ margin: 0, fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
            Designated External Mentor: <strong style={{ color: 'var(--gold)' }}>{report.externalMentorName || "Dr. Rajesh Deshmukh"}</strong>
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>Status:</span>
          <span className={`badge badge-${report.workflowStatus.toLowerCase().replace(/\s+/g, '-')}`}>
            {report.workflowStatus}
          </span>
        </div>
      </div>

      {report.workflowStatus === 'Draft' && (
        <div className="alert-banner info" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div className="alert-icon">
              <ClockIcon size={22} />
            </div>
            <div className="alert-content">
              <h4 className="alert-title">Student Work Diary Review</h4>
              <p className="alert-text">
                Audit candidate's work entries below. You can approve and digitally sign the report or request corrections.
              </p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setShowCorrectionModal(true)}
            >
              <EditIcon size={16} />
              <span>Request Corrections</span>
            </button>
            <button
              type="button"
              className="btn btn-gold"
              onClick={onApproveReport}
            >
              <CheckCircleIcon size={16} />
              <span>Approve & Sign Report</span>
            </button>
          </div>
        </div>
      )}

      {report.workflowStatus === 'Correction Requested' && (
        <div className="alert-banner warning">
          <div className="alert-icon">
            <AlertTriangleIcon size={22} />
          </div>
          <div className="alert-content">
            <h4 className="alert-title">Revisions Requested by You</h4>
            <p className="alert-text">
              You sent the following revision feedback to the student:
            </p>
            <blockquote style={{
              margin: 'var(--space-2) 0',
              padding: 'var(--space-3)',
              background: 'rgba(0,0,0,0.2)',
              borderLeft: '3px solid var(--warning)',
              fontStyle: 'italic',
              color: 'var(--text-primary)'
            }}>
              "{report.correctionNote}"
            </blockquote>
            <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              The report is currently reopened in the student's portal for editing.
            </p>
          </div>
        </div>
      )}

      {report.workflowStatus === 'Submitted' && (
        <div className="alert-banner warning" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
            <div className="alert-icon" style={{ color: 'var(--gold)' }}>
              <ClockIcon size={24} />
            </div>
            <div>
              <h4 className="alert-title" style={{ margin: 0 }}>Action Required: Audit Student's Day-Wise Diary</h4>
              <p className="alert-text" style={{ margin: '4px 0 0 0' }}>
                Verify {completedDays} of {totalDays} completed work entries across {(report.weeks || []).length} weeks, then approve or request corrections.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => setShowCorrectionModal(true)}
            >
              <EditIcon size={16} />
              <span>Request Corrections</span>
            </button>
            <button
              type="button"
              className="btn btn-gold"
              onClick={onApproveReport}
            >
              <CheckCircleIcon size={16} />
              <span>Approve Report</span>
            </button>
          </div>
        </div>
      )}

      {(report.formatMode === 'custom' || report.customFormatConfig?.collegeTemplateFile) && (
        <div className="card" style={{
          background: 'var(--card-secondary)',
          border: '1px solid var(--gold)',
          padding: '16px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 'var(--space-4)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <FileTextIcon size={24} style={{ color: 'var(--gold)', flexShrink: 0 }} />
            <div>
              <span className="badge badge-submitted" style={{ marginBottom: '6px' }}>Student Selected Custom College Format</span>
              <h4 style={{ margin: 0, fontSize: 'var(--text-base)', color: 'var(--gold-light)' }}>
                {report.customFormatConfig?.institutionName || 'Custom College Format'}
              </h4>
              <p style={{ margin: '2px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                Document Title: <strong>{report.customFormatConfig?.mainTitle || 'INTERNSHIP WORK REPORT'}</strong>
                {report.customFormatConfig?.subtitle ? ` • ${report.customFormatConfig.subtitle}` : ''}
              </p>
            </div>
          </div>

          {report.customFormatConfig?.collegeTemplateFile && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ textAlign: 'right' }}>
                <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--gold-light)', display: 'block' }}>
                  {report.customFormatConfig.collegeTemplateFile.name}
                </span>
                <span style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>
                  {report.customFormatConfig.collegeTemplateFile.size} • Attached Format Template
                </span>
              </div>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {report.customFormatConfig.collegeTemplateFile.name.toLowerCase().endsWith('.docx') && (
                  <button
                    type="button"
                    className="btn btn-gold btn-sm"
                    onClick={async () => {
                      const dataUrl = await resolveTemplateDataUrl(report.customFormatConfig.collegeTemplateFile);
                      if (!dataUrl) return;
                      const res = mergeDocxTemplate(dataUrl, report);
                      if (res.success && res.blob) {
                        downloadDocx(res.blob, `${report.studentName || 'Student'}_Verified_Report.docx`);
                      }
                    }}
                    title="Download student's college Word file populated with verified diary entries & signature"
                  >
                    <DownloadIcon size={14} />
                    <span>Download Filled Word (.docx)</span>
                  </button>
                )}
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={async () => {
                    const dataUrl = await resolveTemplateDataUrl(report.customFormatConfig?.collegeTemplateFile);
                    if (!dataUrl) return;
                    const a = document.createElement('a');
                    a.href = dataUrl;
                    a.download = report.customFormatConfig.collegeTemplateFile.name;
                    document.body.appendChild(a);
                    a.click();
                    a.remove();
                  }}
                  title="Download the blank template originally attached by student"
                >
                  <DownloadIcon size={14} />
                  <span>Download Blank Template</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="charts-row">
        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Candidate Academic Details</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Student Name:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{report.studentName || '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Enrollment No:</span>
              <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>{report.enrollmentNumber || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Degree / Program:</span>
              <span>{report.course || '—'}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Technology:</span>
              <span style={{ color: 'var(--emerald-light)' }}>{report.technology || '—'}</span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h4 className="card-title">Mentorship & Internship Period</h4>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)', fontSize: 'var(--text-sm)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Host Company:</span>
              <strong style={{ color: 'var(--text-primary)' }}>{report.companyName || '—'}</strong>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Schedule Pattern:</span>
              <span>{report.scheduleType === '6_days' ? '6 Days/Week (Mon-Sat)' : (report.scheduleType === '7_days' ? '7 Days/Week' : '5 Days/Week (Mon-Fri)')}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid var(--border-color)', paddingBottom: '6px' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Period / Month:</span>
              <span>{report.reportMonth || 'Month 1'} ({formatDate(report.startDate)} to {formatDate(report.endDate)})</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Internship Status:</span>
              <strong style={{ color: 'var(--gold-light)' }}>
                {report.isOngoing !== false ? `Ongoing (Through ${report.ongoingExpectedEnd || 'May 2027'})` : 'Completed'}
              </strong>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="header-left">
            <h3 className="card-title">Day-Wise Work Progress Audit</h3>
            <p style={{ margin: 0, fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              Verified daily tasks submitted for continuous academic assessment.
            </p>
          </div>
          <span className="badge badge-submitted">
            {completedDays} / {totalDays} Days Completed
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {(report.weeks || []).map((week) => (
            <div 
              key={week.id} 
              style={{
                background: 'var(--card-secondary)',
                border: '1px solid var(--border-color)',
                borderRadius: 'var(--radius-md)',
                overflow: 'hidden'
              }}
            >
              <div style={{
                background: 'rgba(255, 255, 255, 0.02)',
                padding: 'var(--space-3) var(--space-4)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                borderBottom: '1px solid var(--border-color)'
              }}>
                <span style={{ fontWeight: 600, color: 'var(--gold-light)' }}>Week {week.weekNumber}</span>
                <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
                  {week.startDate && week.endDate
                    ? `${formatDate(week.startDate)} — ${formatDate(week.endDate)}`
                    : `(${(week.days || []).length} Recorded Days)`}
                </span>
              </div>

              <div style={{ overflowX: 'auto' }}>
                <table className="mentor-reports-table">
                  <thead>
                    <tr>
                      <th style={{ width: '18%' }}>Day & Date</th>
                      <th style={{ width: '64%' }}>Task Description</th>
                      <th style={{ width: '18%' }}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(week.days || []).map((day) => (
                      <tr key={day.id}>
                        <td>
                          <strong>{day.dayName || `Day ${day.dayNumber}`}</strong>
                          <div style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>{formatDate(day.date)}</div>
                        </td>
                        <td style={{ lineHeight: 1.5 }}>{day.taskDescription || '—'}</td>
                        <td>
                          <span className={`badge badge-${(day.status || 'in-progress').toLowerCase().replace(/\s+/g, '-')}`}>
                            {day.status || 'In Progress'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>

      {(report.workflowStatus === 'Approved' || report.workflowStatus === 'Signed') && (
        <div className="card" style={{ border: '1px solid var(--gold)' }}>
          <div className="alert-banner info" style={{ background: 'rgba(226, 178, 118, 0.08)', borderColor: 'var(--gold)' }}>
            <div className="alert-icon" style={{ color: 'var(--gold)' }}>
              <ShieldIcon size={24} />
            </div>
            <div className="alert-content">
              <h4 className="alert-title" style={{ color: 'var(--gold-light)' }}>
                {report.workflowStatus === 'Signed' ? 'Report Digitally Signed & Locked' : 'Report Approved – Ready for Signature'}
              </h4>
              <p className="alert-text">
                {report.workflowStatus === 'Signed'
                  ? 'Digital signature has been recorded and verified. The report is locked and ready for academic printing.'
                  : 'Please draw and submit your authorization signature below to finalize the sign-off.'}
              </p>
            </div>
          </div>

          <div style={{ marginTop: 'var(--space-4)' }}>
            <SignaturePad
              mentorName={report.externalMentorName || "Dr. Rajesh Deshmukh"}
              isSigned={report.workflowStatus === 'Signed'}
              existingSignature={report.mentorSignature}
              signedDate={report.signedDate}
              onSaveSignature={onSaveSignature}
              onClearSignature={onClearSignature}
            />
          </div>
        </div>
      )}

      {showCorrectionModal && (
        <div className="review-modal-backdrop">
          <div className="review-modal">
            <div className="review-modal-header">
              <h3 className="review-modal-title">Request Report Revision</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setShowCorrectionModal(false)}
              >
                <XIcon size={18} />
              </button>
            </div>
            <form onSubmit={handleCorrectionSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
              <div>
                <p style={{ margin: '0 0 8px 0', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)' }}>
                  Provide clear instructions detailing which weeks or days need improvement:
                </p>
                <textarea
                  className="correction-textarea"
                  rows={4}
                  placeholder="e.g. Please expand Week 2 and Week 3 daily descriptions with details on the specific components built."
                  value={correctionInput}
                  onChange={(e) => {
                    setCorrectionInput(e.target.value);
                    if (e.target.value.trim()) setCorrectionError("");
                  }}
                  autoFocus
                />
                {correctionError && (
                  <span style={{ color: 'var(--danger)', fontSize: 'var(--text-xs)', marginTop: '4px', display: 'block' }}>
                    {correctionError}
                  </span>
                )}
              </div>
              <div className="review-actions">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setShowCorrectionModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-gold"
                >
                  Send Correction to Student
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
