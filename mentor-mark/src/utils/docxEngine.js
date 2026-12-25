import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import { renderAsync } from 'docx-preview';
import { formatDate } from './signature.js';

/**
 * Converts a base64 data URL into an ArrayBuffer
 */
export function dataUrlToArrayBuffer(dataUrl) {
  if (!dataUrl) return null;
  const base64Index = dataUrl.indexOf(';base64,');
  const base64 = base64Index >= 0 ? dataUrl.slice(base64Index + 8) : dataUrl;
  const binaryString = window.atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * Normalizes report data into structured template variables for docxtemplater
 */
export function buildTemplateData(report) {
  if (!report) return {};

  const weeks = report.weeks || [];
  const flatTasks = [];
  let dayCounter = 1;

  weeks.forEach((w, wIdx) => {
    const days = w.days || [];
    days.forEach((d) => {
      flatTasks.push({
        index: dayCounter++,
        week: w.weekNumber || wIdx + 1,
        week_number: w.weekNumber || wIdx + 1,
        day_number: d.dayNumber,
        day_name: d.dayName || `Day ${d.dayNumber}`,
        date: formatDate(d.date) || '—',
        description: d.taskDescription || '—',
        status: d.status || 'In Progress',
        hours: d.hours || '8',
        sign: report.workflowStatus === 'Signed' ? 'Verified' : 'Pending'
      });
    });
  });

  const structuredWeeks = weeks.map((w, wIdx) => ({
    week_number: w.weekNumber || wIdx + 1,
    start_date: formatDate(w.startDate) || '—',
    end_date: formatDate(w.endDate) || '—',
    days: (w.days || []).map((d) => ({
      day_number: d.dayNumber,
      day_name: d.dayName || `Day ${d.dayNumber}`,
      date: formatDate(d.date) || '—',
      description: d.taskDescription || '—',
      status: d.status || 'In Progress',
      hours: d.hours || '8',
      sign: report.workflowStatus === 'Signed' ? 'Verified' : 'Pending'
    }))
  }));

  const mentorSigned = report.workflowStatus === 'Signed';
  const mentorName = report.mentorSignerName || report.externalMentorName || 'Designated External Mentor';
  const signText = mentorSigned 
    ? `[Digitally Signed & Verified by ${mentorName} on ${report.signedDate || 'Verified'}]`
    : '[Digital Signature Pending Mentor Verification]';

  return {
    student_name: report.studentName || 'Student Intern',
    enrollment_no: report.enrollmentNumber || '—',
    course: report.course || '—',
    technology: report.technology || '—',
    company_name: report.companyName || '—',
    mentor_name: mentorName,
    guide_name: report.internalGuideName || '—',
    schedule_type: report.scheduleType === '5_days' ? '5 Days / Week (Mon-Fri)' : '6 Days / Week (Mon-Sat)',
    report_month: report.reportMonth || 'Month 1',
    start_date: formatDate(report.startDate) || '—',
    end_date: formatDate(report.endDate) || '—',
    ongoing_end: report.ongoingExpectedEnd || 'May 2027',
    workflow_status: report.workflowStatus || 'Draft',
    declaration: report.customFormatConfig?.declaration || "This is to certify that the student has completed the above logged training activities under designated supervision.",
    mentor_signature: signText,
    signed_date: report.signedDate || '—',
    institution_name: report.customFormatConfig?.institutionName || 'UKA TARASADIA UNIVERSITY',
    main_title: report.customFormatConfig?.mainTitle || 'INTERNSHIP WORK REPORT',
    subtitle: report.customFormatConfig?.subtitle || 'Continuous Academic Evaluation & Industry Mentorship Record',
    tasks: flatTasks,
    weeks: structuredWeeks
  };
}

/**
 * Intelligently fills generic Word templates (like Plaky or arbitrary college templates)
 * that have empty cells without explicit {tags}, using safe XML DOM manipulation.
 */
export function smartFillDocxXml(docXml, report) {
  if (typeof DOMParser === 'undefined' || typeof XMLSerializer === 'undefined') {
    return docXml;
  }

  const data = buildTemplateData(report);
  const tasks = data.tasks || [];
  const parser = new DOMParser();
  const xmlDoc = parser.parseFromString(docXml, 'application/xml');

  if (xmlDoc.getElementsByTagName('parsererror').length > 0) {
    return docXml;
  }

  const W_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';

  const getCellText = (tc) => {
    const texts = tc.getElementsByTagNameNS(W_NS, 't');
    let out = '';
    for (let i = 0; i < texts.length; i++) {
      out += texts[i].textContent || '';
    }
    return out.trim();
  };

  const setCellText = (tc, newText) => {
    const texts = tc.getElementsByTagNameNS(W_NS, 't');
    if (texts.length > 0) {
      texts[0].textContent = newText;
      texts[0].setAttribute('xml:space', 'preserve');
      for (let i = 1; i < texts.length; i++) {
        texts[i].textContent = '';
      }
      return;
    }

    const paragraphs = tc.getElementsByTagNameNS(W_NS, 'p');
    const p = paragraphs.length > 0 ? paragraphs[0] : xmlDoc.createElementNS(W_NS, 'w:p');
    if (paragraphs.length === 0) tc.appendChild(p);

    const runs = p.getElementsByTagNameNS(W_NS, 'r');
    const r = runs.length > 0 ? runs[0] : xmlDoc.createElementNS(W_NS, 'w:r');
    if (runs.length === 0) p.appendChild(r);

    const t = xmlDoc.createElementNS(W_NS, 'w:t');
    t.setAttribute('xml:space', 'preserve');
    t.textContent = newText;
    r.appendChild(t);
  };

  const rows = xmlDoc.getElementsByTagNameNS(W_NS, 'tr');
  for (let rIdx = 0; rIdx < rows.length; rIdx++) {
    const tr = rows[rIdx];
    const cells = [];
    for (let k = 0; k < tr.childNodes.length; k++) {
      const node = tr.childNodes[k];
      if (node.nodeType === 1 && node.localName === 'tc') {
        cells.push(node);
      }
    }
    if (cells.length === 0) continue;

    // Case 1: Key-Value metadata cells
    for (let i = 0; i < cells.length; i++) {
      const label = getCellText(cells[i]).toLowerCase();
      if (i + 1 < cells.length) {
        const nextVal = getCellText(cells[i + 1]);
        if (!nextVal || nextVal === '—' || nextVal === '-') {
          if (/company\s*name|^company$/i.test(label)) {
            setCellText(cells[i + 1], data.company_name || 'Organization');
          } else if (/employee\s*name|student\s*name|candidate\s*name|^name$/i.test(label)) {
            setCellText(cells[i + 1], data.student_name || 'Student');
          } else if (/employee\s*id|enrollment|roll\s*no/i.test(label)) {
            setCellText(cells[i + 1], data.enrollment_no || '1200261EE');
          } else if (/employee\s*position|course|program|branch|domain/i.test(label)) {
            setCellText(cells[i + 1], data.course || data.technology || 'Web Development Intern');
          } else if (/^date$|report\s*date/i.test(label)) {
            setCellText(cells[i + 1], data.start_date || 'May 2026');
          } else if (/company\s*address|location/i.test(label)) {
            setCellText(cells[i + 1], 'Surat, Gujarat');
          } else if (/mentor|supervisor|guide/i.test(label)) {
            setCellText(cells[i + 1], data.mentor_name || 'Industry Mentor');
          }
        }
      }
    }

    // Case 2: Task table rows (e.g. 1. | Daily task | Description | Time log | Status)
    const firstCol = getCellText(cells[0]);
    const rowNumMatch = firstCol.match(/^(\d+)\.?$/);
    if (rowNumMatch && cells.length >= 4) {
      const taskIdx = parseInt(rowNumMatch[1], 10) - 1;
      const currentTask = tasks[taskIdx] || (tasks.length > 0 ? tasks[taskIdx % tasks.length] : null);
      if (currentTask) {
        for (let c = 1; c < cells.length; c++) {
          const cText = getCellText(cells[c]);
          if (c === 1 && (!cText || cText === '—' || cText.toLowerCase().includes('daily task'))) {
            setCellText(cells[c], `${currentTask.day_name}: Internship Tasks`);
          } else if (c === 2 && (!cText || cText === '—' || cText.toLowerCase().includes('description'))) {
            setCellText(cells[c], currentTask.description);
          } else if (c === 3 && (!cText || cText === '—' || cText.toLowerCase().includes('time log'))) {
            setCellText(cells[c], '9:00 AM - 5:00 PM (8h)');
          } else if (c === cells.length - 1 || cText.toLowerCase().includes('not started')) {
            setCellText(cells[c], currentTask.status || 'Completed');
          }
        }
      }
    }
  }

  const serializer = new XMLSerializer();
  return serializer.serializeToString(xmlDoc);
}

/**
 * Merges report data into an uploaded Word .docx template and returns a populated docx Blob
 */
export function mergeDocxTemplate(templateBufferOrDataUrl, report) {
  try {
    let arrayBuffer = templateBufferOrDataUrl;
    if (typeof templateBufferOrDataUrl === 'string') {
      arrayBuffer = dataUrlToArrayBuffer(templateBufferOrDataUrl);
    }
    if (!arrayBuffer) {
      throw new Error('Template file data is missing or empty.');
    }

    const zip = new PizZip(arrayBuffer);
    const docFile = zip.file("word/document.xml");
    const docXml = docFile ? docFile.asText() : "";

    // Step A: If docxtemplater tags exist ({student_name}, {#tasks}, etc.), render with docxtemplater
    if (docXml.includes('{student_name}') || docXml.includes('{#tasks}') || (docXml.includes('{') && docXml.includes('}'))) {
      try {
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
          nullGetter: () => ''
        });

        const data = buildTemplateData(report);
        doc.render(data);

        const generatedZip = doc.getZip();
        return {
          success: true,
          blob: generatedZip.generate({
            type: 'blob',
            mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
          })
        };
      } catch (templaterErr) {
        console.warn('Docxtemplater warning, falling back to smart auto-filler:', templaterErr);
      }
    }

    // Step B: Smart XML auto-filler for generic Word templates without {tags} (e.g. Plaky / college tables)
    if (docXml) {
      const filledXml = smartFillDocxXml(docXml, report);
      zip.file("word/document.xml", filledXml);
      return {
        success: true,
        blob: zip.generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        })
      };
    }

    return {
      success: true,
      blob: new Blob([arrayBuffer], {
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      })
    };
  } catch (error) {
    console.error('Failed to merge docx template:', error);
    return {
      success: false,
      error: error.message || 'Error merging data into docx template'
    };
  }
}

/**
 * Renders a populated docx Blob directly into an HTML container element
 */
export async function renderDocxPreview(docxBlob, containerElement) {
  if (!docxBlob || !containerElement) return;
  try {
    containerElement.innerHTML = '';
    await renderAsync(docxBlob, containerElement, null, {
      className: 'docx-preview-wrapper',
      inWrapper: true,
      ignoreWidth: false,
      ignoreHeight: false,
      renderChanges: false,
      renderHeaders: true,
      renderFooters: true,
      renderFootnotes: true,
      renderEndnotes: true
    });
    return true;
  } catch (err) {
    console.error('Error rendering docx preview:', err);
    containerElement.innerHTML = `
      <div style="padding: 24px; text-align: center; color: #cc6666;">
        <h4>Unable to render live Word preview</h4>
        <p style="font-size: 13px;">${err.message || 'The template file may be formatted with unsupported elements.'}</p>
      </div>
    `;
    return false;
  }
}

/**
 * Downloads a generated docx Blob to the user's computer
 */
export function downloadDocx(docxBlob, filename = 'Internship_Work_Report.docx') {
  if (!docxBlob) return;
  const url = URL.createObjectURL(docxBlob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.docx') ? filename : `${filename}.docx`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
