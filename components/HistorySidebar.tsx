import React, { useEffect, useRef } from 'react';

interface HistoryEntry {
  id: string;
  date: string;
  scriptType: string;
  language: string;
  confidence?: number;
}

interface HistorySidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const CloseIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </svg>
);

const ScrollIcon = () => (
  <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14,2 14,8 20,8"/>
  </svg>
);

function formatDate(iso: string): string {
  try {
    const d = new Date(iso);
    return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
  } catch {
    return iso;
  }
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({ isOpen, onClose }) => {
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Load history from localStorage
  const [entries, setEntries] = React.useState<HistoryEntry[]>([]);

  useEffect(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('analysisHistory') || '[]') as HistoryEntry[];
      setEntries(stored.slice(0, 10));
    } catch {
      setEntries([]);
    }
  }, [isOpen]); // re-load whenever opened

  // Close on Escape
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`history-overlay ${isOpen ? 'visible' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sidebar panel */}
      <aside
        ref={sidebarRef}
        className={`history-sidebar ${isOpen ? 'open' : ''}`}
        aria-label="Analysis history"
        aria-hidden={!isOpen}
      >
        {/* Header */}
        <div
          className="flex items-center justify-between px-5 py-4 sticky top-0"
          style={{
            background: 'rgba(17,17,19,0.95)',
            backdropFilter: 'blur(12px)',
            borderBottom: '1px solid rgba(245,166,35,0.12)',
          }}
        >
          <div>
            <h2 className="font-display font-bold text-lg" style={{ color: '#F0EDE8' }}>
              Analysis History
            </h2>
            <p className="text-xs mt-0.5" style={{ color: '#5A5650' }}>
              {entries.length} recent {entries.length === 1 ? 'session' : 'sessions'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg transition-all"
            style={{ color: '#9A9590', background: 'transparent' }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.color = '#F5A623';
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,166,35,0.1)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.color = '#9A9590';
              (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
            }}
            aria-label="Close history"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Content */}
        <div className="py-4">
          {entries.length === 0 ? (
            <div
              className="flex flex-col items-center justify-center py-16 px-8 text-center"
              style={{ color: '#5A5650' }}
            >
              <div style={{ color: '#3A3A3E', marginBottom: 12 }}>
                <ScrollIcon />
              </div>
              <p className="font-medium text-sm" style={{ color: '#9A9590' }}>No analyses yet</p>
              <p className="text-xs mt-1" style={{ color: '#5A5650' }}>
                Run your first manuscript analysis to see history here.
              </p>
            </div>
          ) : (
            entries.map((entry, i) => (
              <div
                key={entry.id}
                className="history-card"
                style={{ animationDelay: `${i * 60}ms` }}
              >
                <div className="flex items-start gap-3">
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(245,166,35,0.1)', color: '#F5A623' }}
                  >
                    <ScrollIcon />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm truncate" style={{ color: '#F0EDE8' }}>
                      {entry.language}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: '#9A9590' }}>
                      {entry.scriptType}
                    </p>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-xs" style={{ color: '#5A5650' }}>
                        {formatDate(entry.date)}
                      </span>
                      {entry.confidence !== undefined && (
                        <span
                          className="text-xs font-semibold px-2 py-0.5 rounded-full"
                          style={{
                            background:
                              entry.confidence >= 0.85
                                ? 'rgba(29,158,117,0.15)'
                                : entry.confidence >= 0.6
                                ? 'rgba(245,166,35,0.15)'
                                : 'rgba(226,75,74,0.15)',
                            color:
                              entry.confidence >= 0.85
                                ? '#1D9E75'
                                : entry.confidence >= 0.6
                                ? '#F5A623'
                                : '#E24B4A',
                          }}
                        >
                          {Math.round(entry.confidence * 100)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </aside>
    </>
  );
};

/**
 * Call this after a successful analysis to persist it to localStorage.
 */
export function saveAnalysisToHistory(language: string, scriptType: string, confidence?: number): void {
  try {
    const stored = JSON.parse(localStorage.getItem('analysisHistory') || '[]') as HistoryEntry[];
    const entry: HistoryEntry = {
      id: Date.now().toString(),
      date: new Date().toISOString(),
      language,
      scriptType,
      confidence,
    };
    const updated = [entry, ...stored].slice(0, 20);
    localStorage.setItem('analysisHistory', JSON.stringify(updated));
  } catch {
    // Silently fail — non-critical
  }
}
