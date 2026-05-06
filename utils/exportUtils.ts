import { ExportReport } from '../services/geminiService';

/**
 * Triggers the browser's print dialog. 
 * High-fidelity PDF generation is handled by the browser's "Save as PDF" feature,
 * which maintains complex script rendering (Tamil, Ge'ez, etc.) without heavy libraries.
 */
export const generatePDF = () => {
  window.print();
};

/**
 * Converts the scholarly glossary from the report into a CSV format
 * for use in spreadsheet applications or external databases.
 */
export const generateCSV = (report: ExportReport): string => {
  const glossarySection = report.sections.glossary;
  if (!glossarySection || !glossarySection.terms) return '';

  const headers = ['Term', 'Transliteration', 'Definition', 'Etymology'];
  const rows = glossarySection.terms.map(t => [
    `"${t.term.replace(/"/g, '""')}"`,
    `"${t.transliteration.replace(/"/g, '""')}"`,
    `"${t.definition.replace(/"/g, '""')}"`,
    `"${t.etymology.replace(/"/g, '""')}"`
  ]);

  return [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
};

/**
 * Formats the full report as a JSON string for data preservation.
 */
export const generateJSON = (report: ExportReport): string => {
  return JSON.stringify(report, null, 2);
};

/**
 * Generic helper to trigger a file download in the browser.
 */
export const downloadFile = (content: string, fileName: string, contentType: string) => {
  const blob = new Blob([content], { type: contentType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
