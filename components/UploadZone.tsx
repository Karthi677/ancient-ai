import React, { useCallback, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadZoneProps {
  onImageUpload: (file: File) => void;
  imageUrl: string | null;
}

const ACCEPTED = 'image/png,image/jpeg,image/webp,image/tiff,application/pdf';
const FORMAT_PILLS = ['PNG', 'JPG', 'WEBP', 'TIFF', 'PDF'];

/** Floating ancient scroll SVG — pure paths, no external images */
const ScrollSvg: React.FC = () => (
  <svg
    viewBox="0 0 80 80"
    width="72"
    height="72"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
  >
    {/* Outer parchment roll body */}
    <rect x="14" y="16" width="52" height="50" rx="4" fill="rgba(245,166,35,0.08)" stroke="#F5A623" strokeWidth="1.5"/>
    {/* Top roll shadow */}
    <path d="M14 20 Q14 12 20 12 Q26 12 26 18 Q26 12 32 12 Q38 12 38 18 Q38 12 44 12 Q50 12 50 18 Q50 12 56 12 Q62 12 66 18 Q66 12 66 20" stroke="#F5A623" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    {/* Bottom roll shadow */}
    <path d="M14 62 Q14 70 20 70 Q26 70 26 64 Q26 70 32 70 Q38 70 38 64 Q38 70 44 70 Q50 70 50 64 Q50 70 56 70 Q62 70 66 64 Q66 70 66 62" stroke="#F5A623" strokeWidth="1.5" strokeLinecap="round" fill="none"/>
    {/* Text lines on scroll */}
    <line x1="22" y1="28" x2="58" y2="28" stroke="#F5A623" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
    <line x1="22" y1="35" x2="52" y2="35" stroke="#F5A623" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <line x1="22" y1="42" x2="56" y2="42" stroke="#F5A623" strokeWidth="1" strokeLinecap="round" opacity="0.6"/>
    <line x1="22" y1="49" x2="48" y2="49" stroke="#F5A623" strokeWidth="1" strokeLinecap="round" opacity="0.4"/>
    <line x1="22" y1="56" x2="54" y2="56" stroke="#F5A623" strokeWidth="1" strokeLinecap="round" opacity="0.5"/>
    {/* Decorative seal dot */}
    <circle cx="40" cy="14" r="3" fill="#F5A623" opacity="0.7"/>
  </svg>
);

export const UploadZone: React.FC<UploadZoneProps> = ({ onImageUpload, imageUrl }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = useCallback((file: File) => {
    const valid = ['image/png', 'image/jpeg', 'image/webp', 'image/tiff', 'application/pdf'];
    if (valid.includes(file.type)) onImageUpload(file);
  }, [onImageUpload]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  const onDragOver = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(true); };
  const onDragLeave = (e: React.DragEvent) => { e.preventDefault(); setIsDragging(false); };
  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
  };

  return (
    <div style={{ width: '100%' }}>
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED}
        className="hidden"
        onChange={onFileChange}
        aria-label="Upload manuscript image"
      />

      {/* Drop zone */}
      <motion.div
        onClick={() => fileInputRef.current?.click()}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        animate={{
          borderColor: isDragging ? 'rgba(245,166,35,0.9)' : 'rgba(245,166,35,0.35)',
          backgroundColor: isDragging ? 'rgba(245,166,35,0.07)' : 'rgba(17,17,19,0.5)',
          scale: isDragging ? 1.01 : 1,
        }}
        transition={{ duration: 0.2 }}
        style={{
          minHeight: 280,
          borderRadius: 14,
          border: '2px dashed rgba(245,166,35,0.35)',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 0,
          boxShadow: isDragging
            ? '0 0 40px rgba(245,166,35,0.18), inset 0 0 24px rgba(245,166,35,0.06)'
            : '0 0 20px rgba(245,166,35,0.04)',
        }}
      >
        {/* Gold shimmer sweep on drag */}
        <AnimatePresence>
          {isDragging && (
            <motion.div
              initial={{ x: '-100%', opacity: 0.6 }}
              animate={{ x: '200%', opacity: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeInOut' }}
              style={{
                position: 'absolute',
                top: 0, bottom: 0,
                width: '60%',
                background: 'linear-gradient(90deg, transparent, rgba(245,166,35,0.18), transparent)',
                pointerEvents: 'none',
                zIndex: 2,
              }}
            />
          )}
        </AnimatePresence>

        {/* Subtle pulsing ring */}
        <motion.div
          animate={{ opacity: [0.4, 0.7, 0.4] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          style={{
            position: 'absolute',
            inset: 8,
            borderRadius: 10,
            border: '1px solid rgba(245,166,35,0.12)',
            pointerEvents: 'none',
          }}
        />

        {imageUrl ? (
          /* Preview state */
          <img
            src={imageUrl}
            alt="Manuscript preview"
            style={{ width: '100%', height: '100%', objectFit: 'contain', borderRadius: 12 }}
          />
        ) : (
          /* Empty / drag state */
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, padding: '32px 24px', zIndex: 1 }}>
            {/* Floating scroll icon */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
              style={{ filter: 'drop-shadow(0 8px 20px rgba(245,166,35,0.35))' }}
            >
              <ScrollSvg />
            </motion.div>

            {/* Text */}
            <AnimatePresence mode="wait">
              {isDragging ? (
                <motion.div
                  key="dragging"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  style={{ textAlign: 'center' }}
                >
                  <p style={{
                    fontSize: 20, fontWeight: 700,
                    fontFamily: "'Playfair Display', serif",
                    color: '#F5A623',
                    margin: 0,
                  }}>
                    Release to analyze
                  </p>
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2 }}
                  style={{ textAlign: 'center' }}
                >
                  <p style={{
                    fontSize: 18, fontWeight: 600,
                    fontFamily: "'Playfair Display', serif",
                    color: '#F5A623',
                    margin: '0 0 6px',
                  }}>
                    Drop manuscript here
                  </p>
                  <p style={{ fontSize: 14, color: '#9A9590', margin: 0 }}>
                    or click to browse files
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Format pills */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center', marginTop: 4 }}>
              {FORMAT_PILLS.map((fmt, i) => (
                <motion.span
                  key={fmt}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + i * 0.07 }}
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    letterSpacing: '0.06em',
                    padding: '3px 10px',
                    borderRadius: 99,
                    background: 'rgba(245,166,35,0.08)',
                    border: '1px solid rgba(245,166,35,0.25)',
                    color: '#BA7517',
                  }}
                >
                  {fmt}
                </motion.span>
              ))}
            </div>
          </div>
        )}
      </motion.div>
    </div>
  );
};
