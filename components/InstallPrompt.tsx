import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export const InstallPrompt: React.FC = () => {
  const [prompt, setPrompt] = useState<any>(null);
  const [visible, setVisible] = useState(false);
  const [installed, setInstalled] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);
  const [installing, setInstalling] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setInstalled(true);
      return;
    }
    const handler = (e: any) => {
      e.preventDefault();
      setPrompt(e);
      // Show button after 5 s (faster than before)
      setTimeout(() => setVisible(true), 5000);
    };
    window.addEventListener('beforeinstallprompt', handler);
    window.addEventListener('appinstalled', () => {
      setInstalled(true);
      setVisible(false);
    });
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstall = async () => {
    if (!prompt || installing) return;
    setInstalling(true);
    prompt.prompt();
    const { outcome } = await prompt.userChoice;
    if (outcome === 'accepted') setInstalled(true);
    setVisible(false);
    setInstalling(false);
  };

  if (installed || !visible || !prompt) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        style={{
          position: 'fixed',
          bottom: 88,          // above the floating + button
          right: 24,
          zIndex: 9000,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
        }}
      >
        {/* Tooltip */}
        <AnimatePresence>
          {showTooltip && (
            <motion.div
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 4, scale: 0.95 }}
              transition={{ duration: 0.18 }}
              style={{
                background: 'rgba(20, 18, 14, 0.95)',
                border: '1px solid rgba(245,166,35,0.3)',
                borderRadius: 10,
                padding: '8px 14px',
                textAlign: 'center',
                backdropFilter: 'blur(12px)',
                boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
                whiteSpace: 'nowrap',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, color: '#F5A623', marginBottom: 2 }}>
                Install AncientAI
              </div>
              <div style={{ fontSize: 10, color: '#8A8580' }}>
                Add to home screen
              </div>
              {/* Arrow */}
              <div style={{
                position: 'absolute', bottom: -5, left: '50%', transform: 'translateX(-50%)',
                width: 0, height: 0,
                borderLeft: '5px solid transparent',
                borderRight: '5px solid transparent',
                borderTop: '5px solid rgba(245,166,35,0.3)',
              }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* The button — circular logo */}
        <motion.button
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleInstall}
          onMouseEnter={() => setShowTooltip(true)}
          onMouseLeave={() => setShowTooltip(false)}
          style={{
            width: 52,
            height: 52,
            borderRadius: '50%',
            background: installing
              ? 'rgba(29,158,117,0.9)'
              : 'linear-gradient(145deg, #1A1510, #2A2018)',
            border: '1.5px solid rgba(245,166,35,0.45)',
            boxShadow: '0 4px 20px rgba(245,166,35,0.25), 0 2px 8px rgba(0,0,0,0.5)',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexDirection: 'column',
            gap: 1,
            padding: 0,
            outline: 'none',
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          {/* Subtle pulsing ring */}
          <motion.div
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              position: 'absolute', inset: -2,
              borderRadius: '50%',
              border: '1.5px solid rgba(245,166,35,0.3)',
              pointerEvents: 'none',
            }}
          />

          {installing ? (
            /* Spinner when installing */
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round">
              <motion.path d="M12 2a10 10 0 0 1 10 10" animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} style={{ originX: '50%', originY: '50%' }}/>
            </svg>
          ) : (
            <>
              {/* Manuscript scroll logo */}
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#F5A623" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" fill="rgba(245,166,35,0.07)"/>
                <polyline points="14 2 14 8 20 8"/>
                <line x1="16" y1="13" x2="8" y2="13"/>
                <line x1="16" y1="17" x2="8" y2="17"/>
                {/* Download arrow */}
                <path d="M12 22 L12 34" opacity="0"/>
              </svg>
              {/* Small down-arrow indicator */}
              <svg width="10" height="7" viewBox="0 0 10 7" fill="none" style={{ marginTop: -1 }}>
                <path d="M5 6L1 1h8L5 6z" fill="#F5A623" opacity="0.7"/>
              </svg>
            </>
          )}
        </motion.button>

        {/* Dismiss X */}
        <motion.button
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setVisible(false)}
          style={{
            width: 20, height: 20, borderRadius: '50%',
            background: 'rgba(40,38,34,0.9)',
            border: '1px solid rgba(255,255,255,0.12)',
            color: 'rgba(255,255,255,0.4)',
            fontSize: 10, fontWeight: 700,
            cursor: 'pointer', outline: 'none',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 0,
          }}
        >
          ✕
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
};
