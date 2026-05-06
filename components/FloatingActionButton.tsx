import React, { useState, useEffect, useCallback } from 'react';

interface FloatingActionButtonProps {
  onNewAnalysis: () => void;
  onExport:      () => void;
  onHistoryOpen: () => void;
}

const icons = {
  plus: (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
      <line x1="12" y1="5" x2="12" y2="19"/>
      <line x1="5" y1="12" x2="19" y2="12"/>
    </svg>
  ),
  new: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
      <polyline points="14,2 14,8 20,8"/>
      <line x1="12" y1="18" x2="12" y2="12"/>
      <line x1="9" y1="15" x2="15" y2="15"/>
    </svg>
  ),
  export: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
      <polyline points="17,8 12,3 7,8"/>
      <line x1="12" y1="3" x2="12" y2="15"/>
    </svg>
  ),
  history: (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="12,8 12,12 14,14"/>
      <path d="M3.05 11a9 9 0 1 1 .5 4M3 21v-4h4"/>
    </svg>
  ),
};

const FAB_ITEMS = [
  { id: 'new',     label: 'New Analysis', icon: icons.new },
  { id: 'export',  label: 'Export',       icon: icons.export },
  { id: 'history', label: 'History',      icon: icons.history },
];

export const FloatingActionButton: React.FC<FloatingActionButtonProps> = ({
  onNewAnalysis,
  onExport,
  onHistoryOpen,
}) => {
  const [open, setOpen] = useState(false);

  const handleAction = useCallback((id: string) => {
    setOpen(false);
    if (id === 'new')     onNewAnalysis();
    if (id === 'export')  onExport();
    if (id === 'history') onHistoryOpen();
  }, [onNewAnalysis, onExport, onHistoryOpen]);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest('.fab-root')) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [open]);

  return (
    <div className="fab-root" style={{ position: 'fixed', bottom: 28, right: 28, zIndex: 100 }}>
      {/* Radial menu items */}
      <div className="fab-menu">
        {FAB_ITEMS.map((item, i) => (
          <div
            key={item.id}
            className={`fab-item ${open ? 'visible' : ''}`}
            style={{
              transitionDelay: open ? `${i * 60}ms` : `${(FAB_ITEMS.length - 1 - i) * 40}ms`,
            }}
          >
            <span className="fab-item-label">{item.label}</span>
            <button
              className="fab-item-btn"
              onClick={() => handleAction(item.id)}
              aria-label={item.label}
              title={item.label}
            >
              {item.icon}
            </button>
          </div>
        ))}
      </div>

      {/* Main FAB */}
      <button
        className={`fab ${open ? 'open' : ''}`}
        onClick={() => setOpen(v => !v)}
        aria-label={open ? 'Close menu' : 'Open actions'}
        aria-expanded={open}
      >
        {icons.plus}
      </button>
    </div>
  );
};
