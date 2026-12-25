import { useState, useRef, useEffect } from "react";
import { formatDate } from "../utils/signature";
import { DEFAULT_FORMAT_CONFIG } from "../utils/storage";
import { resolveTemplateDataUrl } from "../utils/fileStorage";
import { 
  mergeDocxTemplate, 
  renderDocxPreview, 
  downloadDocx 
} from "../utils/docxEngine.js";
import { 
  PrinterIcon, 
  EditIcon, 
  CheckCircleIcon, 
  DownloadIcon,
  FileTextIcon,
  SendIcon
} from "./common/Icons";

export default function ReportPreview({
  report,
  onNavigateToReview,
  onNavigateToForm,
  onSubmitReport
}) {
  const currentFormatMode = report?.formatMode || 'default';
  const savedCustomConfig = report?.customFormatConfig || DEFAULT_FORMAT_CONFIG;

  const [formatMode, setFormatMode] = useState(currentFormatMode);
  const [customConfig, setCustomConfig] = useState(savedCustomConfig);
  const [prevReport, setPrevReport] = useState(report);

  if (report !== prevReport) {
    setPrevReport(report);
    if (report?.formatMode && report.formatMode !== formatMode) {
      setFormatMode(report.formatMode);
    }
    if (report?.customFormatConfig && report.customFormatConfig !== customConfig) {
      setCustomConfig(report.customFormatConfig);
    }
  }

  const docxContainerRef = useRef(null);

  const [mergedDocxBlob, setMergedDocxBlob] = useState(null);
  const [isDocxRendering, setIsDocxRendering] = useState(false);
  const [docxError, setDocxError] = useState('');
  const [viewLayout, setViewLayout] = useState('docx'); // 'docx' or 'html'

  const activeConfig = (formatMode === 'custom' || report?.formatMode === 'custom')
    ? (report?.customFormatConfig || customConfig)
    : DEFAULT_FORMAT_CONFIG;

  const hasDocxFile = Boolean(
    (report?.formatMode === 'custom' || formatMode === 'custom') &&
    activeConfig.collegeTemplateFile?.name?.toLowerCase().endsWith('.docx') && 
    (activeConfig.collegeTemplateFile?.dataUrl || activeConfig.collegeTemplateFile?.fileKey)
  );

  useEffect(() => {
    let isCancelled = false;

    if (!hasDocxFile || viewLayout !== 'docx' || !activeConfig.collegeTemplateFile) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsDocxRendering(true);
        setDocxError('');

        const dataUrl = await resolveTemplateDataUrl(activeConfig.collegeTemplateFile);
        if (isCancelled) return;
        if (!dataUrl) {
          setDocxError('Template file data not found. Please re-upload the .docx template in Step 1.');
          return;
        }

        const result = mergeDocxTemplate(dataUrl, report);
        if (isCancelled) return;

        if (result.success && result.blob) {
          setMergedDocxBlob(result.blob);
          if (docxContainerRef.current) {
            await renderDocxPreview(result.blob, docxContainerRef.current);
          }
        } else {
          setDocxError(result.error || 'Failed to populate Word template');
        }
      } catch (err) {
        if (!isCancelled) {
          setDocxError(err.message || 'Error processing Word template');
        }
      } finally {
        if (!isCancelled) {
          setIsDocxRendering(false);
        }
      }
    }, 40);

    return () => {
      isCancelled = true;
      clearTimeout(timer);
    };
  }, [hasDocxFile, viewLayout, activeConfig.collegeTemplateFile, report]);

  const handleDownloadPopulatedDocx = async () => {
    if (mergedDocxBlob) {
      downloadDocx(mergedDocxBlob, `${report.studentName || 'Student'}_Internship_Report.docx`);
    } else if (hasDocxFile) {
      const dataUrl = await resolveTemplateDataUrl(activeConfig.collegeTemplateFile);
      if (!dataUrl) return;
      const result = mergeDocxTemplate(dataUrl, report);
      if (result.success && result.blob) {
        downloadDocx(result.blob, `${report.studentName || 'Student'}_Internship_Report.docx`);
      }
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const isSigned = report.workflowStatus === 'Signed' && report.mentorSignature;

  return (
    <div className="report-preview-container" style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-6)' }}>
      <div className="card no-print" style={{
        background: 'var(--card-bg)',
        border: '1px solid var(--border-subtle)',
        display: 'flex',
        flexDirection: 'column',
        gap: 'var(--space-4)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 'var(--space-4)' }}>
          <div>
            <span className="badge badge-submitted" style={{ marginBottom: 'var(--space-2)' }}>Academic Report Export</span>
            <h2 style={{ fontSize: 'var(--text-xl)', color: 'var(--gold-light)', margin: '4px 0' }}>
              College Format Work Diary Preview
            </h2>
            <p style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', margin: 0 }}>
              Authentic white A4 paper layout formatted for university submission and PDF printing.
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)', flexWrap: 'wrap' }}>
            {onNavigateToForm && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={onNavigateToForm}
              >
                <EditIcon size={14} />
                <span>Edit Diary</span>
              </button>
            )}

            {report.workflowStatus !== 'Signed' && onNavigateToReview && (
              <button
                type="button"
                className="btn btn-outline"
                onClick={onNavigateToReview}
              >
                <CheckCircleIcon size={14} />
                <span>Mentor Review</span>
              </button>
            )}

            {hasDocxFile && (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleDownloadPopulatedDocx}
                title="Download populated Word document with daily tasks & mentor sign"
              >
                <DownloadIcon size={14} />
                <span>Download Populated Word (.docx)</span>
              </button>
            )}

            <button
              type="button"
              className="btn btn-gold"
              onClick={handlePrint}
            >
              <PrinterIcon size={16} />
              <span>Print / Save as A4 PDF</span>
            </button>
          </div>
        </div>

        <div style={{
          background: 'var(--card-secondary)',
          border: '1px solid var(--border-subtle)',
          borderRadius: 'var(--radius-md)',
          padding: '14px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span className={`badge ${report.formatMode === 'custom' ? 'badge-signed' : 'badge-submitted'}`}>
                {report.formatMode === 'custom' ? 'Custom College Format Active' : 'Default Website Format Active'}
              </span>
              <strong style={{ fontSize: '13px', color: 'var(--gold-light)' }}>
                {report.formatMode === 'custom'
                  ? (activeConfig.collegeTemplateFile?.name || activeConfig.institutionName || 'College Template')
                  : 'Standard Department Continuous Progress Record'}
              </strong>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: 'var(--text-xs)', color: 'var(--text-secondary)' }}>
              {report.formatMode === 'custom'
                ? 'Report output rendered in your chosen college layout. Selected in Step 1 of your report.'
                : 'Report formatted for university evaluation and submission. Selected in Step 1 of your report.'}
            </p>
          </div>

          {onNavigateToForm && (
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={onNavigateToForm}
              title="Change format mode or upload another template in Step 1 of the Form"
            >
              <EditIcon size={13} />
              <span>Change Format in Form (Step 1)</span>
            </button>
          )}
        </div>
      </div>

      {!isSigned && (
        <div className="alert-banner warning no-print" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="alert-icon">
              <CheckCircleIcon size={20} />
            </div>
            <div className="alert-content">
              <h4 className="alert-title">Previewing Current Report ({report.workflowStatus})</h4>
              <p className="alert-text" style={{ margin: 0 }}>
                {report.workflowStatus === 'Draft' 
                  ? 'Report is still in Draft. Submit this report for mentor review so your mentor can audit entries and apply their digital authorization signature.'
                  : 'Pending digital signature from external industry mentor. Once approved and signed, the verified seal will appear below.'}
              </p>
            </div>
          </div>

          {report.workflowStatus === 'Draft' && onSubmitReport && (
            <button
              type="button"
              className="btn btn-gold btn-sm"
              onClick={onSubmitReport}
              style={{ whiteSpace: 'nowrap' }}
            >
              <SendIcon size={14} />
              <span>Submit Report for Mentor Review</span>
            </button>
          )}
        </div>
      )}

      {hasDocxFile && (
        <div className="card no-print" style={{
          background: 'var(--card-secondary)',
          border: '1px solid var(--gold)',
          padding: '12px 18px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '12px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <FileTextIcon size={20} className="text-gold" />
            <div>
              <strong style={{ fontSize: '13px', color: 'var(--gold-light)' }}>
                College Word Template Attached: {activeConfig.collegeTemplateFile.name}
              </strong>
              <span style={{ display: 'block', fontSize: '11px', color: 'var(--text-secondary)' }}>
                Student diary entries and mentor verification status are auto-merged into your college Word layout.
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: '8px' }}>
            <button
              type="button"
              className={`btn btn-sm ${viewLayout === 'docx' ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => setViewLayout('docx')}
            >
              <span>📄 Word Document Layout</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm ${viewLayout === 'html' ? 'btn-gold' : 'btn-outline'}`}
              onClick={() => setViewLayout('html')}
            >
              <span>📋 Default Web Table Layout</span>
            </button>
          </div>
        </div>
      )}

      <div className="doc-sheet-scroll-container" style={{
        background: '#1A2330',
        padding: '30px 16px',
        borderRadius: 'var(--radius-lg)',
        border: '1px solid var(--border-subtle)',
        overflowX: 'auto',
        display: 'flex',
        justifyContent: 'center'
      }}>
        {hasDocxFile && viewLayout === 'docx' ? (
          <div className="docx-rendered-sheet-container" id="printable-sheet" style={{ width: '100%', maxWidth: '900px' }}>
            {isDocxRendering && (
              <div style={{ padding: '40px', textAlign: 'center', color: 'var(--gold-light)' }}>
                <p style={{ fontSize: '14px', fontWeight: 600 }}>Merging diary entries into Word template...</p>
              </div>
            )}
            {docxError && (
              <div className="alert-banner warning" style={{ width: '100%', boxSizing: 'border-box' }}>
                <p style={{ margin: 0, fontSize: '13px' }}>Template Note: {docxError}. Displaying web layout preview below.</p>
              </div>
            )}
            <div ref={docxContainerRef} style={{ width: '100%', minHeight: '300px' }} />
          </div>
        ) : (
          <div 
            className="college-document-sheet" 
            id="printable-sheet"
            style={{
              background: '#ffffff',
              color: '#111111',
              fontFamily: "'Times New Roman', Times, Georgia, serif",
              width: '100%',
              maxWidth: '860px',
              padding: '40px 48px',
              boxShadow: '0 12px 36px rgba(0,0,0,0.45)',
              borderRadius: '4px',
              boxSizing: 'border-box'
            }}
          >
          <header style={{ textAlign: 'center', borderBottom: '2px solid #111111', paddingBottom: '14px', marginBottom: '20px' }}>
            <div style={{ fontSize: '12pt', fontWeight: 700, letterSpacing: '0.04em', textTransform: 'uppercase', color: '#111111' }}>
              {activeConfig.institutionName}
            </div>
            <h1 style={{ fontSize: '15pt', fontWeight: 800, textTransform: 'uppercase', margin: '6px 0 4px', color: '#000000', letterSpacing: '0.02em' }}>
              {activeConfig.mainTitle}
            </h1>
            <div style={{ fontSize: '10pt', fontStyle: 'italic', color: '#444444' }}>
              {activeConfig.subtitle}
            </div>
            {formatMode === 'custom' && activeConfig.collegeTemplateFile && (
              <div style={{ fontSize: '8.5pt', color: '#555555', marginTop: '4px', fontStyle: 'normal' }}>
                [Official College Template Format Attached: {activeConfig.collegeTemplateFile.name}]
              </div>
            )}
          </header>

          <section style={{ marginBottom: '20px' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #222222', fontSize: '9.5pt' }}>
              <tbody>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700, width: '22%' }}>Student Full Name</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', width: '28%', fontWeight: 700 }}>{report.studentName || '—'}</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700, width: '22%' }}>Enrollment / Roll No.</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', width: '28%', fontFamily: 'monospace' }}>{report.enrollmentNumber || '—'}</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Course & Branch</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>{report.course || '—'}</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Technology / Domain</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>{report.technology || '—'}</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Company / Organization</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', fontWeight: 700 }} colSpan={3}>
                    {report.companyName || '—'}
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>External Industry Mentor</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>{report.externalMentorName || '—'}</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Internal Faculty Guide</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>{report.internalGuideName || '—'}</td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Work Schedule Policy</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>
                    {report.scheduleType === '6_days' ? '6 Days / Week (Mon–Sat)' : (report.scheduleType === '7_days' ? '7 Days / Week' : '5 Days / Week (Mon–Fri)')}
                  </td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Report Period / Cycle</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }}>
                    <strong>{report.reportMonth || "Month 1"}</strong> ({formatDate(report.startDate)} {report.endDate ? `to ${formatDate(report.endDate)}` : ''})
                  </td>
                </tr>
                <tr>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px', background: '#f5f5f5', fontWeight: 700 }}>Internship Status</td>
                  <td style={{ border: '1px solid #333333', padding: '6px 8px' }} colSpan={3}>
                    {report.isOngoing ? `Ongoing (In Progress till ${report.ongoingExpectedEnd || 'May 2027'})` : 'Completed Period'}
                  </td>
                </tr>
              </tbody>
            </table>
          </section>

          <section style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '11pt', fontWeight: 700, margin: '0 0 8px 0', textTransform: 'uppercase', color: '#111111' }}>
              Day-Wise Continuous Work Progress Record
            </h2>

            <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #222222', fontSize: '8.5pt' }}>
              <thead>
                <tr style={{ background: '#f0f0f0', color: '#000000', textAlign: 'left' }}>
                  {activeConfig.showWeekColumn && <th style={{ border: '1px solid #333333', padding: '6px 8px', width: '8%', textAlign: 'center' }}>Week</th>}
                  <th style={{ border: '1px solid #333333', padding: '6px 8px', width: '14%' }}>Day & Date</th>
                  <th style={{ border: '1px solid #333333', padding: '6px 8px' }}>Task Description & Daily Learning Activities</th>
                  {activeConfig.showHoursColumn && <th style={{ border: '1px solid #333333', padding: '6px 8px', width: '10%', textAlign: 'center' }}>Hours</th>}
                  {activeConfig.showStatusColumn && <th style={{ border: '1px solid #333333', padding: '6px 8px', width: '12%', textAlign: 'center' }}>Status</th>}
                  {activeConfig.showSignatureColumn && <th style={{ border: '1px solid #333333', padding: '6px 8px', width: '16%', textAlign: 'center' }}>Mentor Sign</th>}
                </tr>
              </thead>
              <tbody>
                {(report.weeks || []).flatMap((week) => {
                  const days = week.days || [];
                  return days.map((day, dIdx) => (
                    <tr key={day.id || `w${week.weekNumber}_d${dIdx}`} style={{ pageBreakInside: 'avoid' }}>
                      {activeConfig.showWeekColumn && dIdx === 0 && (
                        <td 
                          rowSpan={days.length} 
                          style={{ 
                            border: '1px solid #333333', 
                            padding: '6px 8px', 
                            textAlign: 'center', 
                            verticalAlign: 'middle', 
                            fontWeight: 700,
                            background: '#fafafa'
                          }}
                        >
                          Week {week.weekNumber}
                        </td>
                      )}
                      <td style={{ border: '1px solid #333333', padding: '6px 8px', whiteSpace: 'nowrap' }}>
                        <div style={{ fontWeight: 600 }}>{day.dayName || `Day ${dIdx + 1}`}</div>
                        <div style={{ fontSize: '7.5pt', color: '#555555' }}>{day.date ? formatDate(day.date) : '—'}</div>
                      </td>
                      <td style={{ border: '1px solid #333333', padding: '6px 8px', lineHeight: 1.45 }}>
                        {day.taskDescription || <span style={{ color: '#888888', fontStyle: 'italic' }}>Pending task entry</span>}
                      </td>
                      {activeConfig.showHoursColumn && (
                        <td style={{ border: '1px solid #333333', padding: '6px 8px', textAlign: 'center' }}>
                          8.0 hrs
                        </td>
                      )}
                      {activeConfig.showStatusColumn && (
                        <td style={{ border: '1px solid #333333', padding: '6px 8px', textAlign: 'center' }}>
                          <span style={{ 
                            fontSize: '8pt', 
                            fontWeight: 600,
                            color: day.status === 'Completed' ? '#006600' : '#885500' 
                          }}>
                            {day.status || 'In Progress'}
                          </span>
                        </td>
                      )}
                      {activeConfig.showSignatureColumn && dIdx === 0 && (
                        <td 
                          rowSpan={days.length} 
                          style={{ 
                            border: '1px solid #333333', 
                            padding: '6px 8px', 
                            textAlign: 'center', 
                            verticalAlign: 'middle' 
                          }}
                        >
                          {isSigned ? (
                            <div>
                              <img 
                                src={report.mentorSignature} 
                                alt="Signature" 
                                style={{ maxHeight: '36px', maxWidth: '100px', display: 'block', margin: '0 auto' }} 
                              />
                              <span style={{ fontSize: '7pt', color: '#444444' }}>Verified</span>
                            </div>
                          ) : (
                            <span style={{ fontSize: '7.5pt', color: '#888888' }}>Pending</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ));
                })}
              </tbody>
            </table>
          </section>

          <footer style={{ marginTop: '24px', pageBreakInside: 'avoid' }}>
            <div style={{ fontSize: '9pt', fontStyle: 'italic', color: '#333333', marginBottom: '24px', lineHeight: 1.4 }}>
              <strong>Declaration:</strong> {activeConfig.declaration}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: '30px' }}>
              <div style={{ textAlign: 'center', width: '200px' }}>
                <div style={{ borderBottom: '1px solid #000000', height: '36px', marginBottom: '4px' }}></div>
                <div style={{ fontSize: '9pt', fontWeight: 700 }}>{report.studentName || 'Student Intern'}</div>
                <div style={{ fontSize: '8pt', color: '#555555' }}>Signature of Student</div>
              </div>

              <div style={{ textAlign: 'center', width: '240px' }}>
                <div style={{ borderBottom: '1px solid #000000', minHeight: '36px', marginBottom: '4px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {isSigned && (
                    <img 
                      src={report.mentorSignature} 
                      alt="Mentor Authorization" 
                      style={{ maxHeight: '42px', maxWidth: '140px' }} 
                    />
                  )}
                </div>
                <div style={{ fontSize: '9pt', fontWeight: 700 }}>
                  {report.mentorSignerName || report.externalMentorName || 'Dr. Rajesh Deshmukh'}
                </div>
                <div style={{ fontSize: '8pt', color: '#555555' }}>Designated External Industry Mentor</div>
                {isSigned && report.signedDate && (
                  <div style={{ fontSize: '7.5pt', color: '#006600', fontWeight: 600 }}>Signed on {report.signedDate}</div>
                )}
              </div>

              <div style={{ textAlign: 'center', width: '200px' }}>
                <div style={{ borderBottom: '1px solid #000000', height: '36px', marginBottom: '4px' }}></div>
                <div style={{ fontSize: '9pt', fontWeight: 700 }}>{report.internalGuideName || 'Faculty Coordinator'}</div>
                <div style={{ fontSize: '8pt', color: '#555555' }}>Internal Faculty Guide</div>
              </div>
            </div>
          </footer>
        </div>
        )}
      </div>
    </div>
  );
}
