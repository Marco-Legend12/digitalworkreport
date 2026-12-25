# MENTORMARK – COMPLETE PROJECT UPGRADE & DESIGN SYSTEM IMPLEMENTATION PLAN

## 1. Executive Summary & Objectives
MentorMark is being upgraded from an initial college demo into an **Advanced React-Based Student Internship Report Management System**. The goal is to provide two completely independent, professional portals—**Student Portal** and **Mentor Portal**—plus an elegant **Public Landing Page**, all unified under an **Emerald & Gold Design System** inspired by modern academic SaaS platforms.

---

## 2. Existing Functionality Preservation Matrix
All existing functionality will be strictly preserved and integrated into the upgraded architecture:
1. **Student Login & Authentication**: Client-side role authentication with persistent session state.
2. **Mentor Login & Authentication**: Dedicated portal entry with independent mentor session.
3. **Internship Report Creation & Editing**: Dynamic academic credentials, company information, mentors, and ongoing status through May 2027.
4. **Day-Wise Work Diary (Weekly Breakdown)**: Multi-week accordion view with day-wise logging (HTML, CSS, JS, React in-progress).
5. **1-Click Schedule Auto-Generator**: Automated sequential calendar date population with weekend-skipping business day policies (5-day Mon–Fri, 6-day Mon–Sat, 7-day).
6. **Local Persistence**: Full state restoration via `localStorage`.
7. **Mentor Audit & Review**: Inspection of daily logs with approval and correction actions.
8. **Correction Loop**: Mandatory explanation note, status change to `Correction Requested`, student form unlocking, and student resubmission.
9. **Approval & Digital Signature**: HTML5 Canvas signature pad with touch/mouse pointer events, blank check validation, and verified timestamp seal.
10. **University Printable Sheet**: College document layout with printable stylesheet (`@media print`) that isolates the academic sheet and removes UI elements.

---

## 3. Five Required New Features Architecture

### Feature 1: Automatic Save & Draft Recovery (`useAutoSave.js`)
* Debounced auto-save hook (750ms delay) that monitors changes to the report without spamming `localStorage`.
* Visible save status badge in the header/form: `Saving...`, `Saved (timestamp)`, or `Error`.
* Draft recovery banner prompting restoration if an unsaved session exists.
* Graceful error handling for quota/storage exceptions.

### Feature 2: Report Activity Timeline (`ActivityTimeline.jsx`, `ActivityItem.jsx`, `activityLogger.js`)
* Structured audit event logger capturing every state transition:
  * `REPORT_CREATED`: When a new report is started.
  * `REPORT_EDITED`: When draft modifications are saved.
  * `REPORT_SUBMITTED`: When student submits for review.
  * `CORRECTION_REQUESTED`: When mentor requests changes (includes mentor note).
  * `REPORT_RESUBMITTED`: When student submits updated work.
  * `REPORT_APPROVED`: When mentor approves the report.
  * `REPORT_SIGNED`: When digital signature is recorded.
* Visual vertical timeline with gold/emerald connectors, user role badges, and timestamps.
* Shared across both student and mentor views for complete transparency.

### Feature 3: Mentor Analytics Dashboard (`AnalyticsDashboard.jsx`, `StatCard.jsx`, `ReportChart.jsx`)
* Interactive metrics: Total Reports, Pending Reviews, Approved Reports, Corrections, Signed Reports, and Monthly Progress.
* Status distribution charts and monthly submission velocity bars using pure SVG / CSS (high performance, zero bloated chart libraries).
* Clickable statistic cards that filter the active report list dynamically.
* Search by student name/roll number and filter by status (All, Submitted, Correction Requested, Approved, Signed).

### Feature 4: In-App Notification System (`NotificationContext.jsx`, `NotificationBell.jsx`, `NotificationPanel.jsx`)
* State-managed notification store using React Context and `useReducer`.
* Contextual alerts for students (e.g., "Mentor Dr. Rajesh Deshmukh requested a correction", "Report Approved", "Report Signed").
* Contextual alerts for mentors (e.g., "New report submitted by Aarav Sharma", "Report resubmitted after correction").
* Notification bell with unread count pill badge, dropdown panel, "Mark as Read", "Mark All Read", and direct navigation to the relevant report.

### Feature 5: Advanced Form Validation (`useReportValidation.js`, `ValidationSummary.jsx`, `FormError.jsx`)
* Real-time inline field validation for student info, company details, mentor names, dates, and day-wise task entries.
* Top-level validation summary highlighting incomplete sections before submission.
* Safe draft saving: Incomplete drafts can be saved freely, while final submission strictly enforces complete data integrity.

---

## 4. Design System Specifications (Emerald & Gold)
* **Background (`#001A19`)**: Deepest forest emerald for main app viewports.
* **Sidebar (`#002923`)**: Rich dark pine green for persistent sidebar navigation.
* **Main Cards (`#05302A`)**: Elevated surface panels with subtle emerald borders (`#115E4E`).
* **Secondary Cards (`#00211E`)**: Recessed metric and summary blocks.
* **Primary Gold Accent (`#E2B276`)**: Antique gold gradient for primary buttons, active tabs, and key accents.
* **Light Gold (`#F1D9B3`)**: Subtle gold highlights, badges, and icon accents.
* **Typography**: Primary Warm Ivory (`#F5F0E5`) and Secondary Olive Green (`#8E9E8C`).
* **Icons**: Consistent Lucide-React icon set in gold, muted emerald, and warm ivory.
* **Print Exception**: The printed university evaluation sheet strictly renders on pure white paper (`#FFFFFF`) with crisp black typography (`#000000`) for official academic submission.

---

## 5. Phased Implementation Roadmap
* **Phase 1: Foundation & Design Tokens**: CSS variables, global styles, Lucide icons.
* **Phase 2: Navigation & Portal Architecture**: Public Home landing page, Student Layout, Mentor Layout with independent sidebars and headers.
* **Phase 3: Core State & Utilities**: Multi-report storage store, activity logger, auto-save hook, notification context.
* **Phase 4: Student Portal Experience**: Dashboard, Report Form with auto-save and advanced validation, Report Preview, Activity Timeline.
* **Phase 5: Mentor Portal Experience**: Overview Dashboard, Reports List with search/filter/sort, Report Review with correction modal, Signature Pad integration, Analytics.
* **Phase 6: Integration & Verification**: Cross-portal real-time synchronization, responsive audit, build verification, and final documentation report (`docs/IMPLEMENTATION_REPORT.md`).
