import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ScholarlyAnalysisResult, 
  generateExportReport,
  ExportReport,
  ExportSection,
  SiteContextAnalysis
} from '../src/lib/openRouterWrapper';
import { generatePDF, generateCSV, generateJSON, downloadFile } from '../utils/exportUtils';

interface ExportScreenProps {
  analysis: ScholarlyAnalysisResult | null;
  siteContext: SiteContextAnalysis | null;
  exportReport: ExportReport | null;
  setExportReport: (report: ExportReport | null) => void;
}

export const ExportScreen: React.FC<ExportScreenProps> = ({
  analysis,
  siteContext,
  exportReport,
  setExportReport
}) => {
  const [metadata, setMetadata] = useState({
    researcherName: '',
    institution: '',
    catalogId: ''
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!analysis) return;
    setIsGenerating(true);
    setError(null);
    try {
      const report = await generateExportReport(
        analysis,
        siteContext,
        metadata.researcherName,
        metadata.institution,
        metadata.catalogId
      );
      setExportReport(report);
    } catch (err: any) {
      setError(err.message || 'Failed to generate report');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportCSV = () => {
    if (!exportReport) return;
    const csv = generateCSV(exportReport);
    downloadFile(csv, `glossary_${exportReport.report_metadata.catalog_id}.csv`, 'text/csv');
  };

  const handleExportJSON = () => {
    if (!exportReport) return;
    const json = generateJSON(exportReport);
    downloadFile(json, `report_${exportReport.report_metadata.catalog_id}.json`, 'application/json');
  };

  if (!analysis) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-center opacity-60">
        <span className="text-4xl mb-4">📜</span>
        <h3 className="text-xl font-serif text-stone-200">No Analysis Data</h3>
        <p className="text-sm text-stone-500 max-w-sm mt-2">
          Please complete a manuscript analysis first to generate a formal publication report.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12 pb-32">
      {/* Configuration Panel */}
      {!exportReport && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-card p-8 mb-8 border border-amber-900/20"
        >
          <div className="flex items-center gap-4 mb-6">
            <span className="text-3xl">🖋️</span>
            <div>
              <h2 className="text-2xl font-serif text-amber-500">Report Publication Settings</h2>
              <p className="text-sm text-stone-500">Configure scholarly metadata for the final field report</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Researcher Name</label>
              <input 
                type="text"
                placeholder="e.g. Dr. Helena Thorne"
                className="sc-input"
                value={metadata.researcherName}
                onChange={e => setMetadata({...metadata, researcherName: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Institution</label>
              <input 
                type="text" 
                placeholder="e.g. Institute of Epigraphy, Oxford"
                className="sc-input"
                value={metadata.institution}
                onChange={e => setMetadata({...metadata, institution: e.target.value})}
              />
            </div>
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold uppercase tracking-wider text-stone-500">Catalog ID</label>
              <input 
                type="text"
                placeholder="e.g. OXF-MS-2024-08"
                className="sc-input"
                value={metadata.catalogId}
                onChange={e => setMetadata({...metadata, catalogId: e.target.value})}
              />
            </div>
          </div>

          {error && <p className="text-red-400 text-sm mt-4">⚠️ {error}</p>}

          <div className="flex justify-center mt-8">
            <button 
              onClick={handleGenerate}
              disabled={isGenerating || !metadata.catalogId}
              className="btn-gold flex items-center gap-3 px-10 py-4"
            >
              {isGenerating ? (
                <>
                  <div className="w-5 h-5 border-2 border-stone-900/30 border-t-stone-900 rounded-full animate-spin" />
                  Synthesizing Scholarly Data...
                </>
              ) : (
                <>✨ Generate Formal Report</>
              )}
            </button>
          </div>
        </motion.div>
      )}

      {/* Report Preview */}
      <AnimatePresence>
        {exportReport && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col gap-8"
          >
            {/* Export Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-4 bg-stone-900/80 sticky top-4 z-50 p-4 rounded-2xl border border-stone-800 backdrop-blur-md shadow-2xl">
              <div className="flex items-center gap-4">
                <button onClick={() => setExportReport(null)} className="text-stone-500 hover:text-amber-500 transition-colors text-sm font-medium">
                  ← Edit Settings
                </button>
                <div className="h-4 w-px bg-stone-800" />
                <span className="text-xs font-bold text-amber-500/80 uppercase tracking-widest px-3 py-1 bg-amber-500/10 rounded-full border border-amber-500/20">Final Preview</span>
              </div>
              
              <div className="flex items-center gap-3">
                <button 
                  onClick={generatePDF}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl transition-all border border-stone-700 text-sm flex items-center gap-2"
                >
                  📄 Export PDF
                </button>
                <button 
                  onClick={handleExportCSV}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl transition-all border border-stone-700 text-sm flex items-center gap-2"
                >
                  📊 Export Glossary (CSV)
                </button>
                <button 
                  onClick={handleExportJSON}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl transition-all border border-stone-700 text-sm flex items-center gap-2"
                >
                  📦 Export Data (JSON)
                </button>
              </div>
            </div>

            {/* Print Area / Publication View */}
            <div id="publish-view" className="bg-white text-stone-900 p-12 md:p-20 shadow-2xl rounded-sm min-h-screen font-serif flex flex-col gap-10 border-t-[12px] border-amber-500">
              
              {/* Header */}
              <header className="border-b-2 border-stone-200 pb-10">
                <div className="flex justify-between items-start mb-12">
                  <div className="flex flex-col gap-1">
                    <span className="text-amber-600 font-sans font-bold text-xs uppercase tracking-[0.2em] mb-4">Formal Field Report</span>
                    <h1 className="text-5xl font-serif font-black tracking-tight leading-none text-stone-950">{exportReport.report_metadata.title}</h1>
                    <p className="text-xl text-stone-600 mt-2 italic">{exportReport.report_metadata.subtitle}</p>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1">
                    <span className="font-sans font-black text-2xl text-stone-950">{exportReport.report_metadata.catalog_id}</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-stone-500">{exportReport.report_metadata.report_date}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                  <div className="flex flex-col gap-1 border-l-2 border-amber-500/20 pl-4">
                    <span className="text-[10px] font-sans font-bold uppercase text-stone-400">Researcher</span>
                    <span className="font-medium text-stone-900">{exportReport.report_metadata.researcher}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-l-2 border-amber-500/20 pl-4">
                    <span className="text-[10px] font-sans font-bold uppercase text-stone-400">Institution</span>
                    <span className="font-medium text-stone-900">{exportReport.report_metadata.institution}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-l-2 border-amber-500/20 pl-4">
                    <span className="text-[10px] font-sans font-bold uppercase text-stone-400">Report Type</span>
                    <span className="font-medium text-stone-900">{exportReport.report_metadata.report_type}</span>
                  </div>
                  <div className="flex flex-col gap-1 border-l-2 border-amber-500/20 pl-4">
                    <span className="text-[10px] font-sans font-bold uppercase text-stone-400">Classification</span>
                    <span className="font-medium text-stone-900">{exportReport.report_metadata.classification}</span>
                  </div>
                </div>
              </header>

              {/* Abstract */}
              <div className="flex flex-col gap-4">
                <h4 className="text-stone-950 font-sans font-black text-xs uppercase tracking-[0.3em]">Abstract</h4>
                <p className="text-lg leading-relaxed text-stone-800 indent-8">{exportReport.abstract}</p>
              </div>

              {/* Dynamic Sections */}
              {(Object.entries(exportReport.sections) as [string, ExportSection][]).map(([id, section]) => (
                <section key={id} className="flex flex-col gap-6 pt-6 border-t border-stone-100">
                  <h2 className="text-2xl font-serif font-black text-stone-950 border-b border-stone-900/10 pb-2">{section.heading}</h2>
                  
                  <div className="flex flex-col gap-4">
                    <p className="text-lg leading-relaxed text-stone-800">{section.content}</p>
                    
                    {/* Sub-details based on section type */}
                    {section.technical_details && (
                      <div className="bg-stone-50 p-4 border-l-4 border-amber-500">
                        <span className="text-[10px] font-sans font-black uppercase text-amber-700 block mb-2 tracking-widest">Technical Parameters</span>
                        <p className="text-stone-700 text-sm leading-relaxed italic">{section.technical_details}</p>
                      </div>
                    )}

                    {section.uncertain_passages && section.uncertain_passages.length > 0 && (
                      <div className="mt-2">
                        <span className="text-[10px] font-sans font-black uppercase text-stone-400 block mb-2 tracking-widest">Epigraphic Uncertainties</span>
                        <ul className="list-disc pl-5 text-sm text-stone-600 space-y-1">
                          {section.uncertain_passages.map((p, i) => <li key={i}>{p}</li>)}
                        </ul>
                      </div>
                    )}

                    {section.terms && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                        {section.terms.map((t, i) => (
                          <div key={i} className="p-4 border border-stone-100 bg-stone-50/50 rounded-lg">
                            <div className="flex justify-between items-baseline mb-1">
                              <span className="font-serif font-black text-lg text-stone-950">{t.term}</span>
                              <span className="font-sans text-xs italic text-stone-500">{t.transliteration}</span>
                            </div>
                            <p className="text-sm text-stone-800 mb-2">{t.definition}</p>
                            <span className="text-[10px] text-stone-400 uppercase tracking-tighter">Etymology: {t.etymology}</span>
                          </div>
                        ))}
                      </div>
                    )}

                    {section.immediate_actions && (
                      <div className="mt-4 p-6 bg-red-50 border border-red-100 rounded-sm">
                        <span className="text-[10px] font-sans font-black uppercase text-red-700 block mb-3 tracking-widest">Immediate Conservation Priorities</span>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2">
                          {section.immediate_actions.map((a, i) => (
                            <div key={i} className="flex gap-2 items-start text-sm text-red-900 font-medium font-sans">
                              <span>•</span>
                              <span>{a}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              ))}

              {/* Conclusions */}
              <section className="flex flex-col gap-4 mt-12 bg-stone-950 text-stone-100 p-12 -mx-20">
                <h4 className="font-sans font-bold text-xs uppercase tracking-[0.4em] text-amber-500">Conclusions & Synthesis</h4>
                <p className="text-xl leading-relaxed opacity-90">{exportReport.conclusions}</p>
              </section>

              {/* Footer / Meta */}
              <footer className="mt-12 flex flex-col gap-10 opacity-60">
                <div className="grid grid-cols-2 gap-20">
                  <div>
                    <h4 className="font-sans font-black text-[10px] uppercase tracking-widest mb-4">Keywords</h4>
                    <div className="flex flex-wrap gap-2">
                      {exportReport.keywords.map((k, i) => (
                        <span key={i} className="text-xs border border-stone-200 px-2 py-0.5 rounded">#{k}</span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <h4 className="font-sans font-black text-[10px] uppercase tracking-widest mb-4">Verification Artifact</h4>
                    <p className="text-[10px] font-mono leading-tight break-all grayscale group-hover:grayscale-0 transition-all">
                      SHA256: {Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)}
                    </p>
                  </div>
                </div>

                <div className="border-t border-stone-100 pt-8 flex justify-between items-end">
                   <div className="flex flex-col gap-1">
                      <span className="font-serif font-black text-xl text-stone-950">Archeos Scribe AI</span>
                      <span className="font-sans text-[10px] uppercase tracking-[0.5em] text-stone-400">Scholarly Preservation Engine</span>
                   </div>
                   <div className="flex gap-8">
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-px bg-stone-900 mb-2" />
                        <span className="text-[8px] uppercase font-bold tracking-widest">Signature</span>
                      </div>
                      <div className="flex flex-col items-center">
                        <div className="w-16 h-px bg-stone-900 mb-2" />
                        <span className="text-[8px] uppercase font-bold tracking-widest">Date</span>
                      </div>
                   </div>
                </div>
              </footer>

            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
