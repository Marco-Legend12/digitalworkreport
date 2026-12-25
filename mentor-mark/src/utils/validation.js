export function validateField(name, value, allValues = {}) {
  switch (name) {
    case 'studentName':
      if (!value || !value.trim()) return 'Student full name is required.';
      if (value.trim().length < 2) return 'Student name must be at least 2 characters.';
      return null;

    case 'enrollmentNumber':
      if (!value || !value.trim()) return 'Enrollment / Roll Number is required.';
      if (value.trim().length < 3) return 'Enrollment number must be at least 3 characters.';
      return null;

    case 'companyName':
      if (!value || !value.trim()) return 'Company / Organization name is required.';
      return null;

    case 'externalMentorName':
      if (!value || !value.trim()) return 'External Mentor name is required.';
      return null;

    case 'internalGuideName':
      if (!value || !value.trim()) return 'Internal College Guide name is required.';
      return null;

    case 'startDate':
      if (!value) return 'Internship start date is required.';
      if (isNaN(new Date(value).getTime())) return 'Please enter a valid start date.';
      return null;

    case 'endDate':
      if (!allValues.isOngoing) {
        if (!value) return 'Internship end date is required for completed duration.';
        if (allValues.startDate && new Date(value) < new Date(allValues.startDate)) {
          return 'End date cannot be earlier than start date.';
        }
      }
      return null;

    default:
      return null;
  }
}

export function validateReport(report) {
  const errors = {};
  const summary = [];

  const fieldsToCheck = [
    'studentName',
    'enrollmentNumber',
    'companyName',
    'externalMentorName',
    'internalGuideName',
    'startDate',
    'endDate'
  ];

  fieldsToCheck.forEach(field => {
    const error = validateField(field, report[field], report);
    if (error) {
      errors[field] = error;
      summary.push(error);
    }
  });

  let totalTasksFilled = 0;
  if (Array.isArray(report.weeks)) {
    report.weeks.forEach(w => {
      if (Array.isArray(w.days)) {
        w.days.forEach(d => {
          if (d.taskDescription && d.taskDescription.trim().length >= 5) {
            totalTasksFilled++;
          }
        });
      }
    });
  }

  if (totalTasksFilled === 0) {
    const taskError = 'Please record at least one day of work activities (min 5 characters per task).';
    errors.tasks = taskError;
    summary.push(taskError);
  }

  return {
    isValid: summary.length === 0,
    errors,
    summary,
    totalTasksFilled
  };
}
