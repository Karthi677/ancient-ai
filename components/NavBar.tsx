import React from 'react';
import { useOfflineMode } from '../contexts/OfflineModeContext';

// ── Tab Icons ────────────────────────────────────────────────
const ScrollIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
    <polyline points="14,2 14,8 20,8"/>
    <line x1="16" y1="13" x2="8" y2="13"/>
    <line x1="16" y1="17" x2="8" y2="17"/>
    <line x1="10" y1="9" x2="8" y2="9"/>
  </svg>
);
const MagnifierIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
    <line x1="8" y1="11" x2="14" y2="11"/>
    <line x1="11" y1="8" x2="11" y2="14"/>
  </svg>
);
const StackIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="5" width="20" height="4" rx="1"/>
    <rect x="2" y="11" width="20" height="4" rx="1" opacity="0.6"/>
    <rect x="2" y="17" width="20" height="4" rx="1" opacity="0.35"/>
  </svg>
);
const CursorIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
    <line x1="9" y1="10" x2="15" y2="10"/>
    <line x1="12" y1="7" x2="12" y2="13"/>
  </svg>
);
const EyeScanIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
    <circle cx="12" cy="12" r="3"/>
    <line x1="3" y1="3" x2="6" y2="6" strokeDasharray="3 2"/>
    <line x1="21" y1="3" x2="18" y2="6" strokeDasharray="3 2"/>
  </svg>
);
const CompareIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3v18"/>
    <path d="M5 6l-2 6h4L5 6z"/>
    <path d="M19 6l-2 6h4L19 6z"/>
    <path d="M3 18h6"/><path d="M15 18h6"/>
  </svg>
);
const MapPinIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);
const CalendarClockIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/>
    <path d="M16 2v4M8 2v4M3 10h5"/>
    <circle cx="18" cy="18" r="4"/>
    <path d="M18 16v2l1 1"/>
  </svg>
);
const ExportIcon = () => (
  <svg className="tab-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 14.89V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4.11"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

// ── Navbar-only icons ────────────────────────────────────────
const BellIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
  </svg>
);
const SunIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="5"/>
    <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/>
    <line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
    <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/>
    <line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
  </svg>
);
const MoonIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
  </svg>
);
const ActivityIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>
  </svg>
);

// ── Logo ────────────────────────────────────────────────────
const LogoSvg = () => (
  <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="logo-icon">
    <defs>
      <radialGradient id="lg1" cx="50%" cy="50%" r="50%">
        <stop offset="0%"  stopColor="#F5A623" stopOpacity="1"/>
        <stop offset="100%" stopColor="#C47D0E" stopOpacity="0.8"/>
      </radialGradient>
      <radialGradient id="lg2" cx="50%" cy="50%" r="50%">
        <stop offset="0%"  stopColor="#FFD580" stopOpacity="0.9"/>
        <stop offset="100%" stopColor="#F5A623" stopOpacity="0.6"/>
      </radialGradient>
    </defs>

    {/* Outer glow ring */}
    <circle cx="20" cy="20" r="19" stroke="#F5A623" strokeWidth="0.6" strokeOpacity="0.2"/>

    {/* Atom orbital ring 1 — tilted */}
    <ellipse cx="20" cy="20" rx="17" ry="6.5"
      stroke="url(#lg1)" strokeWidth="1.4"
      transform="rotate(-35 20 20)" fill="none" strokeOpacity="0.85"/>

    {/* Atom orbital ring 2 — tilted other way */}
    <ellipse cx="20" cy="20" rx="17" ry="6.5"
      stroke="url(#lg1)" strokeWidth="1.4"
      transform="rotate(35 20 20)" fill="none" strokeOpacity="0.65"/>

    {/* Atom orbital ring 3 — vertical */}
    <ellipse cx="20" cy="20" rx="17" ry="6.5"
      stroke="url(#lg1)" strokeWidth="1.4"
      transform="rotate(90 20 20)" fill="none" strokeOpacity="0.45"/>

    {/* Nucleus */}
    <circle cx="20" cy="20" r="4" fill="url(#lg1)"/>
    <circle cx="20" cy="20" r="2.2" fill="#FFE0A0" fillOpacity="0.9"/>

    {/* Electron dots on orbits */}
    <circle cx="36.2" cy="17.6" r="1.5" fill="url(#lg2)"/>
    <circle cx="6.8"  cy="26.4" r="1.2" fill="url(#lg2)" fillOpacity="0.7"/>
    <circle cx="20"   cy="3.5"  r="1.3" fill="url(#lg2)" fillOpacity="0.8"/>

    {/* Scroll base (bottom-right) */}
    <path d="M26 29 Q30 27 31 30 Q30 33 26 32 Q22 33 21 30 Q22 27 26 29Z"
      fill="#F5A623" fillOpacity="0.22" stroke="#F5A623" strokeWidth="0.7" strokeOpacity="0.6"/>
    <line x1="22.5" y1="30" x2="29.5" y2="30" stroke="#F5A623" strokeWidth="0.7" strokeOpacity="0.5"/>
    <line x1="23"   y1="31.4" x2="29" y2="31.4" stroke="#F5A623" strokeWidth="0.5" strokeOpacity="0.35"/>
  </svg>
);

// ── Types ────────────────────────────────────────────────────
export type ActiveTab = 'image' | 'transcribe' | 'batch' | 'text' | 'ocr' | 'compare' | 'site' | 'dating' | 'export';

interface NavBarProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onHistoryOpen: () => void;
  historyCount?: number;
  onDiagnosticsOpen?: () => void;
}

const TABS: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
  { id: 'image',      label: 'Manuscript Analysis', icon: <ScrollIcon /> },
  { id: 'transcribe', label: 'Word Detector',        icon: <MagnifierIcon /> },
  { id: 'batch',      label: 'Batch Processing',     icon: <StackIcon /> },
  { id: 'text',       label: 'Text Completion',      icon: <CursorIcon /> },
  { id: 'ocr',        label: 'Image Intelligence',   icon: <EyeScanIcon /> },
  { id: 'compare',    label: 'Compare',              icon: <CompareIcon /> },
  { id: 'site',       label: 'Site Context',         icon: <MapPinIcon /> },
  { id: 'dating',     label: 'Paleo Dating',         icon: <CalendarClockIcon /> },
  { id: 'export',     label: 'Export Report',        icon: <ExportIcon /> },
];

// ── Online/Offline Pill ──────────────────────────────────────
const OnlineOfflinePill: React.FC = () => {
  const { mode, toggleMode, networkOffline } = useOfflineMode();
  const isOffline = mode === 'offline';
  const dotColor  = networkOffline ? '#E24B4A' : isOffline ? '#F5A623' : '#1D9E75';
  const label     = networkOffline ? 'NO NET'  : isOffline ? 'Offline'  : 'Online';

  return (
    <button
      id="online-offline-toggle"
      onClick={toggleMode}
      title={isOffline
        ? 'Switch to Online mode (uses Gemini AI)'
        : 'Switch to Offline mode (uses pre-loaded samples — no internet needed)'}
      aria-label={`Connection mode: ${mode}. Click to toggle.`}
      style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '5px 11px', borderRadius: 20,
        border: `1px solid ${isOffline ? 'rgba(245,166,35,0.45)' : 'rgba(29,158,117,0.45)'}`,
        background: isOffline ? 'rgba(245,166,35,0.10)' : 'rgba(29,158,117,0.10)',
        cursor: 'pointer', transition: 'all 0.2s ease', flexShrink: 0,
      }}
    >
      {/* Pulsing status dot */}
      <span style={{
        width: 7, height: 7, borderRadius: '50%',
        background: dotColor,
        boxShadow: `0 0 6px ${dotColor}`,
        flexShrink: 0,
        ...(networkOffline ? { animation: 'pulseDot 1.4s ease-in-out infinite' } : {}),
      }} />
      <span style={{
        fontSize: 11, fontWeight: 700, letterSpacing: '0.04em',
        color: dotColor, textTransform: 'uppercase',
      }}>{label}</span>
    </button>
  );
};

// ── Mobile Top Bar (logo + offline toggle) — only visible on phones ──
const MobileTopBar: React.FC<{ theme: 'light'|'dark'; onToggleTheme: () => void }> = ({ theme, onToggleTheme }) => {
  const { mode, toggleMode, networkOffline } = useOfflineMode();
  const isOffline = mode === 'offline';
  const dotColor  = networkOffline ? '#E24B4A' : isOffline ? '#F5A623' : '#1D9E75';

  return (
    <div className="mobile-top-bar">
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <LogoSvg />
        <div>
          <span style={{ fontSize: 14, fontWeight: 700, color: '#F0EDE8', fontFamily: 'var(--font-display)' }}>
            Archeos <span style={{ color: '#F5A623' }}>AI</span>
          </span>
          <br />
          <span style={{ fontSize: 9, color: '#5A5650', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
            Manuscript Scholar
          </span>
        </div>
      </div>

      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

        {/* Online / Offline toggle pill */}
        <button
          id="mobile-mode-toggle"
          onClick={toggleMode}
          aria-label={`Mode: ${mode}. Tap to switch.`}
          style={{
            display: 'flex', alignItems: 'center', gap: 5,
            padding: '6px 12px', borderRadius: 20,
            border: `1.5px solid ${isOffline ? 'rgba(245,166,35,0.6)' : 'rgba(29,158,117,0.6)'}`,
            background: isOffline ? 'rgba(245,166,35,0.12)' : 'rgba(29,158,117,0.12)',
            cursor: 'pointer',
            WebkitTapHighlightColor: 'transparent',
            touchAction: 'manipulation',
          }}
        >
          <span style={{
            width: 7, height: 7, borderRadius: '50%',
            background: dotColor, boxShadow: `0 0 6px ${dotColor}`, flexShrink: 0,
          }} />
          <span style={{ fontSize: 11, fontWeight: 700, color: dotColor, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            {networkOffline ? 'No Net' : isOffline ? 'Offline' : 'Online'}
          </span>
        </button>

        {/* Theme toggle */}
        <button
          onClick={onToggleTheme}
          style={{ background: 'transparent', border: 'none', color: '#9A9590', padding: 6, cursor: 'pointer', WebkitTapHighlightColor: 'transparent' }}
          aria-label="Toggle theme"
        >
          {theme === 'light' ? <MoonIcon /> : <SunIcon />}
        </button>
      </div>
    </div>
  );
};

// ── NavBar Component ─────────────────────────────────────────
export const NavBar: React.FC<NavBarProps> = ({
  activeTab, onTabChange, theme, onToggleTheme,
  onHistoryOpen, historyCount = 0, onDiagnosticsOpen,
}) => (
  <>
    {/* Mobile-only top bar */}
    <MobileTopBar theme={theme} onToggleTheme={onToggleTheme} />

    <header className="navbar">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-4">

        {/* Logo + Title — desktop only */}
        <div className="flex items-center gap-3 flex-shrink-0 desktop-logo">
          <LogoSvg />
          <div>
            <h1 className="font-display font-bold text-lg leading-tight" style={{ color: '#F0EDE8' }}>
              Archeos <span style={{ color: '#F5A623' }}>AI</span>
            </h1>
            <p className="text-xs font-medium tracking-wider uppercase" style={{ color: '#5A5650' }}>
              Ancient Manuscript Scholar
            </p>
          </div>
        </div>

        {/* Tab Bar */}
        <nav className="tab-bar flex-1 max-w-2xl" role="tablist" aria-label="Application sections">
          {TABS.map((tab) => (
            <button
              key={tab.id} role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => onTabChange(tab.id)}
              className={`tab-btn ${activeTab === tab.id ? 'tab-active' : ''}`}
              title={tab.label}
            >
              {tab.icon}
              <span className="tab-label">{tab.label}</span>
            </button>
          ))}
        </nav>

        {/* Right Controls — desktop only */}
        <div className="flex items-center gap-2 flex-shrink-0 desktop-controls">

          {/* Online/Offline pill */}
          <OnlineOfflinePill />

          {/* History Bell */}
          <button
            onClick={onHistoryOpen}
            className="relative p-2 rounded-xl transition-all duration-200"
            style={{ color: '#9A9590', background: 'transparent' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#F5A623'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,166,35,0.08)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#9A9590'; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
            aria-label="Analysis history" title="History"
          >
            <BellIcon />
            {historyCount > 0 && (
              <span className="absolute top-0.5 right-0.5 min-w-[16px] h-4 text-[10px] font-bold flex items-center justify-center rounded-full"
                style={{ background: '#F5A623', color: '#0A0A0B', padding: '0 3px' }}>
                {historyCount > 9 ? '9+' : historyCount}
              </span>
            )}
          </button>

          {/* Diagnostics */}
          {onDiagnosticsOpen && (
            <button onClick={onDiagnosticsOpen} className="navbar-action-btn"
              title="System Diagnostics" aria-label="System Diagnostics">
              <ActivityIcon />
            </button>
          )}

          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 rounded-xl transition-all duration-200"
            style={{ color: '#9A9590', background: 'transparent' }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.color = '#F5A623'; (e.currentTarget as HTMLButtonElement).style.background = 'rgba(245,166,35,0.08)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.color = '#9A9590'; (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
            aria-label="Toggle theme"
          >
            {theme === 'light' ? <MoonIcon /> : <SunIcon />}
          </button>

          {/* Avatar */}
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold cursor-pointer"
            style={{ background: 'linear-gradient(135deg, #F5A623, #BA7517)', color: '#0A0A0B', boxShadow: '0 0 0 2px rgba(245,166,35,0.3)' }}
            title="Researcher profile">
            R
          </div>
        </div>
      </div>
    </header>
  </>
);
