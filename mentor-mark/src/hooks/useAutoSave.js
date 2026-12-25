import { useState, useEffect, useRef, useCallback } from 'react';
import { saveReport, loadReport } from '../utils/storage';

export function useAutoSave(data, delay = 1200) {
  const [status, setStatus] = useState('idle');
  const [lastSaved, setLastSaved] = useState(() => {
    const existing = loadReport();
    return existing?.lastSavedAt ? new Date(existing.lastSavedAt) : null;
  });
  const [errorMessage, setErrorMessage] = useState(null);

  const prevDataRef = useRef(null);
  const latestDataRef = useRef(data);
  const saveTimeoutRef = useRef(null);
  const isInitialMount = useRef(true);

  useEffect(() => {
    latestDataRef.current = data;
  }, [data]);

  const performSave = useCallback((dataToSave) => {
    setStatus('saving');
    try {
      const timestamp = new Date().toISOString();
      const payload = {
        ...dataToSave,
        lastSavedAt: timestamp
      };

      const success = saveReport(payload);
      if (success) {
        setStatus('saved');
        setLastSaved(new Date(timestamp));
        setErrorMessage(null);
        prevDataRef.current = JSON.stringify(dataToSave);
      } else {
        setStatus('error');
        setErrorMessage('Unable to save draft to storage.');
      }
    } catch (err) {
      setStatus('error');
      setErrorMessage(err.message || 'Auto-save failed.');
    }
  }, []);

  const manualSave = useCallback(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    performSave(latestDataRef.current);
  }, [performSave]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      prevDataRef.current = JSON.stringify(data);
      return;
    }

    const serialized = JSON.stringify(data);
    if (serialized === prevDataRef.current) {
      return;
    }

    setStatus('saving');

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(() => {
      performSave(latestDataRef.current);
    }, delay);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [data, delay, performSave]);

  return {
    status,
    lastSaved,
    errorMessage,
    manualSave
  };
}
