import { useState, useMemo, useCallback } from 'react';
import { validateReport } from '../utils/validation';

export function useReportValidation(reportData) {
  const [touched, setTouched] = useState({});
  const [submittedAttempt, setSubmittedAttempt] = useState(false);

  const validationResult = useMemo(() => {
    return validateReport(reportData);
  }, [reportData]);

  const handleBlur = useCallback((fieldName) => {
    setTouched(prev => ({ ...prev, [fieldName]: true }));
  }, []);

  const getFieldError = useCallback((fieldName) => {
    if (submittedAttempt || touched[fieldName]) {
      return validationResult.errors[fieldName] || null;
    }
    return null;
  }, [submittedAttempt, touched, validationResult.errors]);

  const triggerValidation = useCallback(() => {
    setSubmittedAttempt(true);
    return validationResult.isValid;
  }, [validationResult.isValid]);

  const resetValidation = useCallback(() => {
    setTouched({});
    setSubmittedAttempt(false);
  }, []);

  return {
    isValid: validationResult.isValid,
    errors: validationResult.errors,
    summary: validationResult.summary,
    totalTasksFilled: validationResult.totalTasksFilled,
    touched,
    submittedAttempt,
    handleBlur,
    getFieldError,
    triggerValidation,
    resetValidation
  };
}
