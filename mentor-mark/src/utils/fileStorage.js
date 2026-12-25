const DB_NAME = 'mentormark_files_db';
const STORE_NAME = 'templates';

const memoryCache = new Map();

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB not available'));
      return;
    }
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export function saveTemplateFileToDb(fileKey, dataUrl) {
  if (!fileKey || !dataUrl) return;
  memoryCache.set(fileKey, dataUrl);
  openDb()
    .then((db) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(dataUrl, fileKey);
    })
    .catch(() => {});
}

export async function loadTemplateFileFromDb(fileKey) {
  if (!fileKey) return null;
  if (memoryCache.has(fileKey)) {
    return memoryCache.get(fileKey);
  }
  try {
    const db = await openDb();
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(fileKey);
      req.onsuccess = () => {
        const val = req.result || null;
        if (val) memoryCache.set(fileKey, val);
        resolve(val);
      };
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function resolveTemplateDataUrl(collegeTemplateFile) {
  if (!collegeTemplateFile) return null;
  if (collegeTemplateFile.dataUrl) {
    if (collegeTemplateFile.fileKey) {
      memoryCache.set(collegeTemplateFile.fileKey, collegeTemplateFile.dataUrl);
    }
    return collegeTemplateFile.dataUrl;
  }
  if (collegeTemplateFile.fileKey) {
    return await loadTemplateFileFromDb(collegeTemplateFile.fileKey);
  }
  return null;
}

/**
 * Returns a lightweight copy of a report with large base64 dataUrl offloaded to IndexedDB
 * so localStorage never hits QuotaExceededError.
 */
export function stripLargeFileDataForStorage(report) {
  if (!report || typeof report !== 'object') return report;
  const file = report.customFormatConfig?.collegeTemplateFile;
  if (!file || !file.dataUrl) return report;

  const fileKey = file.fileKey || `tpl_${report.id || 'default'}_${file.name || 'file'}`;
  saveTemplateFileToDb(fileKey, file.dataUrl);

  return {
    ...report,
    customFormatConfig: {
      ...report.customFormatConfig,
      collegeTemplateFile: {
        name: file.name,
        size: file.size,
        type: file.type,
        uploadedAt: file.uploadedAt,
        fileKey
      }
    }
  };
}
