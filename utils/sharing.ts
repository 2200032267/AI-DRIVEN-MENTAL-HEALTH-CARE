import type { ShareableReport, ShareableReportData } from '../types';

const STORAGE_KEY = 'mindai_shared_reports';

const generateId = () => {
    return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
}

export const createShareLink = (data: ShareableReportData): string => {
  const allReports = getStoredReports();
  const newReport: ShareableReport = {
    id: generateId(),
    createdAt: new Date().toISOString(),
    data: data,
  };
  
  allReports[newReport.id] = newReport;
  
  try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(allReports));
      return `/share/${newReport.id}`;
  } catch(e) {
      console.error("Could not save to local storage", e);
      return '';
  }
};

export const getSharedReportData = (id: string): ShareableReport | null => {
  const allReports = getStoredReports();
  const report = allReports[id];

  if (!report) return null;
  // In a real app, you would add expiration logic here.
  // For example, if a report is older than 7 days, delete it.
  
  return report;
};


const getStoredReports = (): Record<string, ShareableReport> => {
    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        return stored ? JSON.parse(stored) : {};
    } catch(e) {
        console.error("Could not read from local storage", e);
        return {};
    }
}
