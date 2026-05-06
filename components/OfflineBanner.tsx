import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOfflineMode } from '../contexts/OfflineModeContext';

export const OfflineBanner: React.FC = () => {
  const { isOffline } = useOfflineMode();
  const [savedTime, setSavedTime] = useState<string | null>(null);
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    try {
      const t = localStorage.getItem('archeos_last_analysis_time');
      const d = localStorage.getItem('archeos_last_analysis');
      if (t && d) {
        const date = new Date(t);
        setSavedTime(
          date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) +
          ' · ' + date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
        );
        setHasSaved(true);
      }
    } catch { /* ignore */ }
  }, [isOffline]);

  const clearSaved = () => {
    try {
      localStorage.removeItem('archeos_last_analysis');
      localStorage.removeItem('archeos_last_analysis_time');
      setHasSaved(false);
      setSavedTime(null);
      window.location.reload();
    } catch { /* ignore */ }
  };

  return (
    <AnimatePresence>
      {isOffline && (
        <motion.div
          initial={{ height: 0, opacity: 0 }}
          animate={{ height: 'auto', opacity: 1 }}
          exit={{ height: 0, opacity: 0 }}
          transition={{ duration: 0.3 }}
          style={{ overflow: 'hidden' }}
        >
          <div style={{
            background: 'linear-gradient(90deg, #1a1200 0%, #1e1500 100%)',
            borderBottom: '1px solid rgba(245,166,35,0.25)',
            padding: '8px 20px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontSize: '11px',
            color: '#c8a84b',
            fontFamily: 'Inter, sans-serif',
            letterSpacing: '0.04em',
          }}>
            {/* Left: mode indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {/* Cloud-off SVG */}
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#F5A623" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M2 2l20 20M5.782 5.782A7 7 0 0 0 9 19h8.5a4.5 4.5 0 0 0 1.548-8.737M18.5 10.5a4.5 4.5 0 0 0-5.5-4.39" />
              </svg>
              <span style={{ fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em', color: '#F5A623' }}>
                OFFLINE MODE
              </span>
              <span style={{ color: 'rgba(245,166,35,0.5)', margin: '0 4px' }}>·</span>
              <span style={{ opacity: 0.7 }}>Pre-loaded scholarly samples active</span>
            </div>

            {/* Right: saved analysis indicator */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              {hasSaved && savedTime ? (
                <>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    {/* Check circle SVG */}
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#1D9E75" strokeWidth="2.5" strokeLinecap="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
                    </svg>
                    <span style={{ color: '#1D9E75', fontWeight: 600 }}>Last analysis restored</span>
                    <span style={{ opacity: 0.6, color: '#c8a84b' }}>({savedTime})</span>
                  </div>
                  <button
                    onClick={clearSaved}
                    title="Clear saved analysis"
                    style={{
                      background: 'none',
                      border: '1px solid rgba(226,75,74,0.35)',
                      borderRadius: '4px',
                      padding: '2px 8px',
                      cursor: 'pointer',
                      color: 'rgba(226,75,74,0.8)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '10px',
                      fontFamily: 'inherit',
                    }}
                  >
                    ✕ Clear
                  </button>
                </>
              ) : (
                <span style={{ opacity: 0.55, fontStyle: 'italic' }}>
                  No saved analysis · Run ONLINE once to cache results
                </span>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
