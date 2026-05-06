import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OFFLINE_SAMPLES, type OfflineSample } from '../src/lib/offlineData';

interface Props { onSelect: (sample: OfflineSample) => void; }

// ── Icons ────────────────────────────────────────────────────────────────────
const Icon = ({ d, size = 16, fill }: { d: string; size?: number; fill?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill ? 'currentColor' : 'none'}
    stroke={fill ? 'none' : 'currentColor'} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
    <path d={d}/>
  </svg>
);

const SCRIPT_GLYPHS: Record<string, string> = {
  'Devanagari': 'अ', 'Tamil-Brahmi Phase 2': 'க', 'Grantha': 'ก',
  "Ge'ez (Ethiopic Fidel)": 'ሀ', 'Śāradā': '𑆃',
};

// ── Tab type ─────────────────────────────────────────────────────────────────
type Tab = 'library' | 'compare' | 'timeline' | 'dating';

const TABS: { id: Tab; label: string; icon: string }[] = [
  { id: 'library',  label: 'Library',  icon: 'M4 19.5A2.5 2.5 0 0 1 6.5 17H20M4 19.5A2.5 2.5 0 0 0 6.5 22H20V2H6.5A2.5 2.5 0 0 0 4 4.5v15z' },
  { id: 'compare',  label: 'Compare',  icon: 'M9 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M12 3v18' },
  { id: 'timeline', label: 'Timeline', icon: 'M12 8v4l3 3M3 12a9 9 0 1 0 18 0 9 9 0 0 0-18 0' },
  { id: 'dating',   label: 'Dating',   icon: 'M8 2v4M16 2v4M3 10h18M3 6h18a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z' },
];

// ── Library card ─────────────────────────────────────────────────────────────
function SampleCard({ sample, onSelect, index }: { sample: OfflineSample; onSelect: () => void; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [imgErr, setImgErr] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay: index * 0.07, type: 'spring', stiffness: 80 }}
      whileHover={{ y: -5, scale: 1.01 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      style={{
        background: hovered ? 'rgba(22,20,16,0.97)' : 'rgba(16,14,10,0.94)',
        border: `1px solid ${hovered ? sample.thumbnailColor + '55' : 'rgba(255,255,255,0.06)'}`,
        borderRadius: 18, overflow: 'hidden', cursor: 'pointer',
        boxShadow: hovered ? `0 18px 48px rgba(0,0,0,0.5), 0 0 24px ${sample.thumbnailColor}18` : '0 4px 20px rgba(0,0,0,0.3)',
        transition: 'all 0.3s ease', position: 'relative',
      }}
    >
      {/* Colored top beam */}
      <div style={{
        height: 2, background: `linear-gradient(90deg, transparent, ${sample.thumbnailColor}, transparent)`,
        opacity: hovered ? 1 : 0.3, transition: 'opacity 0.3s',
      }} />

      {/* Thumbnail */}
      <div style={{ height: 148, position: 'relative', overflow: 'hidden', background: '#080806' }}>
        {!imgErr
          ? <motion.img src={sample.path} alt={sample.name} onError={() => setImgErr(true)}
              animate={{ scale: hovered ? 1.06 : 1 }} transition={{ duration: 0.5 }}
              style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(25%) brightness(0.65)' }} />
          : <div style={{ width: '100%', height: '100%', background: sample.accentGradient,
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                          fontSize: 60, opacity: 0.5 }}>
              {SCRIPT_GLYPHS[sample.script] || '📜'}
            </div>
        }
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 30%, rgba(8,8,6,0.88))' }} />
        {/* Badges */}
        <div style={{ position: 'absolute', top: 8, right: 8, background: sample.thumbnailColor,
                      color: '#070705', fontSize: 9, fontWeight: 800, padding: '2px 7px',
                      borderRadius: 5, textTransform: 'uppercase', letterSpacing: '.05em' }}>
          {sample.script.split(' ')[0]}
        </div>
        <div style={{ position: 'absolute', top: 8, left: 8, background: 'rgba(0,0,0,0.65)',
                      backdropFilter: 'blur(8px)', color: '#DDD8D0', fontSize: 9, fontWeight: 600,
                      padding: '2px 7px', borderRadius: 5, border: '1px solid rgba(255,255,255,0.1)' }}>
          {sample.century}
        </div>
        <div style={{ position: 'absolute', bottom: 8, left: 8,
                      background: 'rgba(16,185,129,0.88)', backdropFilter: 'blur(8px)',
                      display: 'flex', alignItems: 'center', gap: 3, padding: '2px 7px', borderRadius: 4 }}>
          <svg width="8" height="8" viewBox="0 0 24 24" fill="currentColor"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/></svg>
          <span style={{ fontSize: 9, fontWeight: 700, color: '#fff', letterSpacing: '.05em', textTransform: 'uppercase' }}>Instant</span>
        </div>
        {/* Glyph watermark */}
        <div style={{ position: 'absolute', bottom: 6, right: 10, fontSize: 34, opacity: 0.15, color: '#fff', userSelect: 'none' }}>
          {SCRIPT_GLYPHS[sample.script] || '⊕'}
        </div>
      </div>

      {/* Body */}
      <div style={{ padding: '14px 16px 16px' }}>
        <div style={{ display: 'inline-block', background: sample.accentGradient,
                      border: `1px solid ${sample.thumbnailColor}28`, borderRadius: 4,
                      padding: '1px 7px', marginBottom: 6 }}>
          <span style={{ fontSize: 9, fontWeight: 700, color: sample.thumbnailColor,
                         textTransform: 'uppercase', letterSpacing: '.06em' }}>{sample.period}</span>
        </div>
        <h3 style={{ margin: '0 0 3px', fontSize: 13, fontWeight: 700, color: '#EDE8E0',
                     fontFamily: '"Playfair Display", Georgia, serif', lineHeight: 1.3 }}>
          {sample.name}
        </h3>
        <p style={{ margin: '0 0 8px', fontSize: 10.5, color: '#5A5650' }}>
          {sample.language} · {sample.origin}
        </p>

        {/* Expandable description */}
        <AnimatePresence>
          {expanded && (
            <motion.p
              initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}
              style={{ margin: '0 0 10px', fontSize: 11, color: '#7A7570', lineHeight: 1.6, overflow: 'hidden' }}>
              {sample.description}
            </motion.p>
          )}
        </AnimatePresence>

        {/* Tag row */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 12 }}>
          {[sample.material, sample.script].map(t => (
            <span key={t} style={{ fontSize: 9.5, padding: '2px 7px', borderRadius: 4,
                                   background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.07)',
                                   color: '#6A6560' }}>{t}</span>
          ))}
        </div>

        {/* CTA row */}
        <div style={{ display: 'flex', gap: 6 }}>
          <motion.button
            whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
            onClick={onSelect}
            style={{
              flex: 1, background: `linear-gradient(135deg, ${sample.thumbnailColor}CC, ${sample.thumbnailColor}88)`,
              border: 'none', borderRadius: 8, padding: '8px 0',
              color: '#070705', fontWeight: 700, fontSize: 11.5, cursor: 'pointer', letterSpacing: '.02em',
            }}>
            Analyse this manuscript →
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.93 }}
            onClick={() => setExpanded(e => !e)}
            style={{
              width: 34, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 8, cursor: 'pointer', color: '#8A8580', display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
            <span style={{ fontSize: 16, lineHeight: 1, transform: expanded ? 'rotate(180deg)' : 'none', display: 'inline-block', transition: 'transform .2s' }}>⌃</span>
          </motion.button>
        </div>
      </div>

      {/* Hover glow */}
      <AnimatePresence>
        {hovered && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', borderRadius: 18,
                     background: `radial-gradient(ellipse at 50% 0%, ${sample.thumbnailColor}0A 0%, transparent 70%)` }} />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// ── Compare Tab ───────────────────────────────────────────────────────────────
function CompareTab({ onSelect }: { onSelect: (s: OfflineSample) => void }) {
  const [left, setLeft] = useState<OfflineSample | null>(null);
  const [right, setRight] = useState<OfflineSample | null>(null);
  const [picking, setPicking] = useState<'left' | 'right' | null>(null);

  const COMPARE_FIELDS = [
    { label: 'Script',     get: (s: OfflineSample) => s.script },
    { label: 'Language',   get: (s: OfflineSample) => s.language },
    { label: 'Century',    get: (s: OfflineSample) => s.century },
    { label: 'Period',     get: (s: OfflineSample) => s.period },
    { label: 'Origin',     get: (s: OfflineSample) => s.origin },
    { label: 'Material',   get: (s: OfflineSample) => s.material },
    { label: 'Script Dir', get: (s: OfflineSample) => s.analysis?.script_analysis?.writing_direction ?? '—' },
    { label: 'Confidence', get: (s: OfflineSample) => s.analysis?.transcription?.confidence ? (s.analysis.transcription.confidence * 100).toFixed(0) + '%' : '—' },
  ];

  if (picking) {
    return (
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <motion.button whileHover={{ scale: 1.06 }} onClick={() => setPicking(null)}
            style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                     borderRadius: 8, padding: '6px 12px', color: '#9A9590', cursor: 'pointer', fontSize: 12 }}>
            ← Back
          </motion.button>
          <span style={{ fontSize: 13, color: '#8A8580' }}>
            Select manuscript for <strong style={{ color: picking === 'left' ? '#F59E0B' : '#60A5FA' }}>
              {picking === 'left' ? 'left' : 'right'} column
            </strong>
          </span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 12 }}>
          {OFFLINE_SAMPLES.map(s => (
            <motion.div key={s.id} whileHover={{ scale: 1.02, y: -3 }}
              onClick={() => { picking === 'left' ? setLeft(s) : setRight(s); setPicking(null); }}
              style={{
                background: 'rgba(18,16,12,0.96)', border: `1px solid ${s.thumbnailColor}44`,
                borderRadius: 12, padding: '14px 16px', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 12,
              }}>
              <div style={{ width: 36, height: 36, borderRadius: '50%', background: s.accentGradient,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 20, border: `1px solid ${s.thumbnailColor}44`, flexShrink: 0 }}>
                {SCRIPT_GLYPHS[s.script] || '📜'}
              </div>
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: '#DDD8D0' }}>{s.name}</div>
                <div style={{ fontSize: 10, color: '#6A6560' }}>{s.century} · {s.script}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <p style={{ fontSize: 12, color: '#6A6560', marginBottom: 16 }}>
        Select two manuscripts to compare their scripts, periods, materials and analysis data side by side.
      </p>

      {/* Column selectors */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr auto 1fr', gap: 12, marginBottom: 20, alignItems: 'start' }}>
        {(['left', 'right'] as const).map((side, si) => {
          const chosen = side === 'left' ? left : right;
          return (
            <motion.div key={side} whileHover={{ scale: 1.02 }}
              onClick={() => setPicking(side)}
              style={{
                background: 'rgba(18,16,12,0.96)',
                border: `1.5px dashed ${chosen ? (side === 'left' ? '#F59E0B66' : '#60A5FA66') : 'rgba(255,255,255,0.1)'}`,
                borderRadius: 14, padding: '16px 14px', cursor: 'pointer', textAlign: 'center' as const, minHeight: 80,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6,
              }}>
              {chosen ? (
                <>
                  <div style={{ fontSize: 28 }}>{SCRIPT_GLYPHS[chosen.script] || '📜'}</div>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#DDE0D8' }}>{chosen.name}</div>
                  <div style={{ fontSize: 10, color: '#6A6560' }}>{chosen.century}</div>
                  <span style={{ fontSize: 10, color: side === 'left' ? '#F59E0B' : '#60A5FA', marginTop: 2 }}>Tap to change</span>
                </>
              ) : (
                <>
                  <div style={{ fontSize: 28, opacity: 0.3 }}>+</div>
                  <div style={{ fontSize: 12, color: '#5A5650' }}>Select {side} manuscript</div>
                </>
              )}
            </motion.div>
          );
        })}
        {/* VS badge */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontSize: 13, fontWeight: 800, color: '#4A4540', background: 'rgba(255,255,255,0.04)',
                         border: '1px solid rgba(255,255,255,0.08)', borderRadius: '50%',
                         width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>VS</span>
        </div>
      </div>

      {/* Comparison table */}
      <AnimatePresence>
        {left && right && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
            style={{ borderRadius: 14, overflow: 'hidden', border: '1px solid rgba(255,255,255,0.07)' }}>
            {/* Header */}
            <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr',
                           background: 'rgba(30,28,22,0.98)', borderBottom: '1px solid rgba(255,255,255,0.07)' }}>
              <div style={{ padding: '10px 14px', fontSize: 10, color: '#5A5650', fontWeight: 700, textTransform: 'uppercase' }}>Field</div>
              {[left, right].map((s, i) => (
                <div key={i} style={{ padding: '10px 14px', borderLeft: '1px solid rgba(255,255,255,0.05)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: i === 0 ? '#F59E0B' : '#60A5FA' }}>{s.name}</div>
                </div>
              ))}
            </div>
            {/* Rows */}
            {COMPARE_FIELDS.map((field, fi) => {
              const lv = field.get(left); const rv = field.get(right);
              const same = lv === rv;
              return (
                <div key={field.label}
                  style={{ display: 'grid', gridTemplateColumns: '120px 1fr 1fr',
                           background: fi % 2 === 0 ? 'rgba(16,14,10,0.9)' : 'rgba(20,18,14,0.9)',
                           borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
                  <div style={{ padding: '9px 14px', fontSize: 10, fontWeight: 700,
                                 color: '#5A5650', textTransform: 'uppercase', letterSpacing: '.05em', alignSelf: 'center' }}>
                    {field.label}
                  </div>
                  {[lv, rv].map((v, i) => (
                    <div key={i} style={{ padding: '9px 14px', borderLeft: '1px solid rgba(255,255,255,0.04)',
                                          fontSize: 11.5, color: same ? '#6A8060' : (i === 0 ? '#DDD8D0' : '#DDD8D0') }}>
                      {v}
                      {!same && <span style={{ display: 'inline-block', width: 6, height: 6, borderRadius: '50%',
                                               background: i === 0 ? '#F59E0B' : '#60A5FA', marginLeft: 5, verticalAlign: 'middle' }} />}
                    </div>
                  ))}
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Analyse either */}
      {(left || right) && (
        <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
          {[left, right].filter(Boolean).map((s, i) => s && (
            <motion.button key={s.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
              onClick={() => onSelect(s)}
              style={{
                flex: 1, background: i === 0 ? 'rgba(245,158,11,0.18)' : 'rgba(96,165,250,0.18)',
                border: `1px solid ${i === 0 ? 'rgba(245,158,11,0.35)' : 'rgba(96,165,250,0.35)'}`,
                borderRadius: 9, padding: '9px 14px', cursor: 'pointer',
                color: i === 0 ? '#F59E0B' : '#60A5FA', fontWeight: 700, fontSize: 12,
              }}>
              Analyse {s.name.split(' ')[0]}…
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Timeline Tab ──────────────────────────────────────────────────────────────
function TimelineTab({ onSelect }: { onSelect: (s: OfflineSample) => void }) {
  const [active, setActive] = useState<string | null>(null);

  const events = [
    { year: -200,  sample: OFFLINE_SAMPLES.find(s => s.id === 'jambai-tamil-brahmi')!,  label: '200 BCE' },
    { year: 300,   sample: OFFLINE_SAMPLES.find(s => s.id === 'arthashastra-grantha')!, label: '3rd C CE' },
    { year: 1100,  sample: OFFLINE_SAMPLES.find(s => s.id === 'ethiopic-geez')!,        label: '11th C CE' },
    { year: 1150,  sample: OFFLINE_SAMPLES.find(s => s.id === 'sharada-birchbark')!,    label: '12th C CE' },
    { year: 1650,  sample: OFFLINE_SAMPLES.find(s => s.id === 'rigveda-manuscript')!,   label: '17th C CE' },
  ].filter(e => e.sample);

  const minY = -400; const maxY = 1800;
  const span = maxY - minY;
  const toPercent = (y: number) => ((y - minY) / span) * 100;

  return (
    <div>
      <p style={{ fontSize: 12, color: '#6A6560', marginBottom: 20 }}>
        Chronological view of all 5 manuscripts from 200 BCE to 17th century CE. Click any node to open.
      </p>

      {/* Absolute timeline */}
      <div style={{ position: 'relative', height: 80, marginBottom: 24, overflowX: 'auto' }}>
        {/* Axis line */}
        <div style={{ position: 'absolute', left: '2%', right: '2%', top: '50%',
                       height: 2, background: 'rgba(255,255,255,0.08)', borderRadius: 2 }} />
        {/* Left cap — BCE */}
        <span style={{ position: 'absolute', left: '1%', top: '60%', fontSize: 10, color: '#4A4540' }}>200 BCE</span>
        <span style={{ position: 'absolute', right: '1%', top: '60%', fontSize: 10, color: '#4A4540' }}>1700 CE</span>

        {/* Event nodes */}
        {events.map((e, i) => {
          const pct = toPercent(e.year);
          const isActive = active === e.sample.id;
          return (
            <motion.div key={e.sample.id}
              animate={{ scale: isActive ? 1.3 : 1 }}
              style={{ position: 'absolute', left: `${pct}%`, top: '50%', transform: 'translate(-50%, -50%)', zIndex: 2 }}>
              {/* Tick line */}
              <div style={{ position: 'absolute', bottom: '100%', left: '50%', width: 1.5,
                             height: i % 2 === 0 ? 18 : 0, background: e.sample.thumbnailColor + '88', transform: 'translateX(-50%)' }} />
              <div style={{ position: 'absolute', top: '100%', left: '50%', width: 1.5,
                             height: i % 2 === 1 ? 18 : 0, background: e.sample.thumbnailColor + '88', transform: 'translateX(-50%)' }} />
              {/* Label above/below */}
              <div style={{
                position: 'absolute', [i % 2 === 0 ? 'bottom' : 'top']: 'calc(100% + 4px)',
                left: '50%', transform: 'translateX(-50%)', whiteSpace: 'nowrap',
                fontSize: 9, color: e.sample.thumbnailColor, fontWeight: 700,
              }}>
                {e.label}
              </div>
              {/* Node */}
              <motion.div
                whileHover={{ scale: 1.4 }} whileTap={{ scale: 0.9 }}
                onClick={() => setActive(active === e.sample.id ? null : e.sample.id)}
                style={{
                  width: 16, height: 16, borderRadius: '50%',
                  background: isActive ? e.sample.thumbnailColor : `${e.sample.thumbnailColor}55`,
                  border: `2px solid ${e.sample.thumbnailColor}`,
                  cursor: 'pointer', boxShadow: isActive ? `0 0 12px ${e.sample.thumbnailColor}66` : 'none',
                }} />
            </motion.div>
          );
        })}
      </div>

      {/* Selected card */}
      <AnimatePresence>
        {active && (() => {
          const evt = events.find(e => e.sample.id === active);
          if (!evt) return null;
          const s = evt.sample;
          return (
            <motion.div key={active}
              initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
              style={{
                background: 'rgba(18,16,12,0.97)', border: `1px solid ${s.thumbnailColor}44`,
                borderRadius: 14, padding: '18px 20px', display: 'flex', gap: 16, alignItems: 'flex-start',
              }}>
              <div style={{ fontSize: 48, flexShrink: 0, opacity: 0.7 }}>{SCRIPT_GLYPHS[s.script] || '📜'}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: s.thumbnailColor, textTransform: 'uppercase',
                               letterSpacing: '.06em', marginBottom: 4 }}>{evt.label} · {s.period}</div>
                <h4 style={{ margin: '0 0 4px', fontSize: 15, fontWeight: 700, color: '#EDE8E0',
                              fontFamily: '"Playfair Display", serif' }}>{s.name}</h4>
                <p style={{ margin: '0 0 8px', fontSize: 11.5, color: '#7A7570', lineHeight: 1.6 }}>{s.description}</p>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
                  {[s.language, s.origin, s.material].map(t => (
                    <span key={t} style={{ fontSize: 10, padding: '2px 8px', borderRadius: 5,
                                           background: 'rgba(255,255,255,0.05)', color: '#6A6560',
                                           border: '1px solid rgba(255,255,255,0.08)' }}>{t}</span>
                  ))}
                </div>
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} onClick={() => onSelect(s)}
                  style={{
                    background: `linear-gradient(135deg, ${s.thumbnailColor}CC, ${s.thumbnailColor}88)`,
                    border: 'none', borderRadius: 8, padding: '8px 18px',
                    color: '#070705', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                  }}>
                  Analyse this manuscript →
                </motion.button>
              </div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Cards list */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 16 }}>
        {events.map((e, i) => (
          <motion.div key={e.sample.id}
            initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.07 }}
            onClick={() => setActive(active === e.sample.id ? null : e.sample.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 12,
              background: active === e.sample.id ? `${e.sample.thumbnailColor}12` : 'rgba(16,14,10,0.7)',
              border: `1px solid ${active === e.sample.id ? e.sample.thumbnailColor + '44' : 'rgba(255,255,255,0.05)'}`,
              borderRadius: 10, padding: '10px 14px', cursor: 'pointer',
              transition: 'all 0.2s',
            }}>
            <div style={{ width: 10, height: 10, borderRadius: '50%', background: e.sample.thumbnailColor, flexShrink: 0 }} />
            <div style={{ minWidth: 70, fontSize: 11, fontWeight: 700, color: e.sample.thumbnailColor }}>{e.label}</div>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 12, fontWeight: 600, color: '#DDD8D0' }}>{e.sample.name}</div>
              <div style={{ fontSize: 10, color: '#5A5650' }}>{e.sample.script} · {e.sample.origin}</div>
            </div>
            <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }}
              onClick={ev => { ev.stopPropagation(); onSelect(e.sample); }}
              style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)',
                        borderRadius: 6, padding: '4px 10px', fontSize: 10.5, color: '#9A9590', cursor: 'pointer', fontWeight: 600 }}>
              Open
            </motion.button>
          </motion.div>
        ))}
      </div>
    </div>
  );
}

// ── Dating Tab ────────────────────────────────────────────────────────────────
function DatingTab({ onSelect }: { onSelect: (s: OfflineSample) => void }) {
  const [result, setResult] = useState<OfflineSample | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});

  const Q: { q: string; opts: { label: string; scripts: string[] }[] }[] = [
    { q: 'What is the writing direction?',
      opts: [
        { label: 'Left-to-right', scripts: ['rigveda-manuscript', 'arthashastra-grantha', 'ethiopic-geez', 'sharada-birchbark'] },
        { label: 'Right-to-left', scripts: ['jambai-tamil-brahmi'] },
      ]},
    { q: 'What is the primary material?',
      opts: [
        { label: 'Paper / Palm leaf', scripts: ['rigveda-manuscript', 'arthashastra-grantha'] },
        { label: 'Stone surface', scripts: ['jambai-tamil-brahmi'] },
        { label: 'Vellum / Animal skin', scripts: ['ethiopic-geez'] },
        { label: 'Bark', scripts: ['sharada-birchbark'] },
      ]},
    { q: 'Approximate script region?',
      opts: [
        { label: 'North India / Himalayan', scripts: ['rigveda-manuscript', 'sharada-birchbark'] },
        { label: 'South India', scripts: ['arthashastra-grantha', 'jambai-tamil-brahmi'] },
        { label: 'East Africa / Horn of Africa', scripts: ['ethiopic-geez'] },
      ]},
  ];

  const setAnswer = (qi: number, scripts: string[]) => {
    const next = { ...answers, [qi]: scripts.join(',') };
    setAnswers(next);
    // After all questions answered, find best match
    if (Object.keys(next).length === Q.length) {
      const allScripts = Object.values(next).map(v => String(v).split(','));
      const intersection = allScripts.reduce((a, b) => a.filter(x => b.includes(x)));
      const matched = OFFLINE_SAMPLES.find(s => intersection.includes(s.id));
      setResult(matched || OFFLINE_SAMPLES[0]);
    }
  };

  const reset = () => { setAnswers({}); setResult(null); };

  return (
    <div>
      <p style={{ fontSize: 12, color: '#6A6560', marginBottom: 16, lineHeight: 1.6 }}>
        Answer a few questions about your manuscript to identify which pre-loaded sample is most similar. Useful for quick offline script identification.
      </p>

      {result ? (
        /* Result card */
        <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}
          style={{
            background: 'rgba(18,16,12,0.97)', border: `1.5px solid ${result.thumbnailColor}55`,
            borderRadius: 16, overflow: 'hidden',
          }}>
          {/* Top bar */}
          <div style={{ height: 3, background: `linear-gradient(90deg, transparent, ${result.thumbnailColor}, transparent)` }} />
          <div style={{ padding: '20px 22px' }}>
            <div style={{ fontSize: 10, fontWeight: 800, color: '#1D9E75', textTransform: 'uppercase',
                           letterSpacing: '.08em', marginBottom: 8 }}>✓ Best match identified</div>
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
              <div style={{ fontSize: 52, flexShrink: 0 }}>{SCRIPT_GLYPHS[result.script] || '📜'}</div>
              <div>
                <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 700, color: '#EDE8E0',
                              fontFamily: '"Playfair Display", serif' }}>{result.name}</h3>
                <p style={{ margin: '0 0 6px', fontSize: 12, color: result.thumbnailColor, fontWeight: 700 }}>
                  {result.period} · {result.century}
                </p>
                <p style={{ margin: 0, fontSize: 11.5, color: '#7A7570', lineHeight: 1.6 }}>{result.description}</p>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 16 }}>
              {[
                { label: 'Script', value: result.script },
                { label: 'Language', value: result.language },
                { label: 'Origin', value: result.origin },
                { label: 'Material', value: result.material },
              ].map(row => (
                <div key={row.label} style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 8, padding: '8px 12px' }}>
                  <div style={{ fontSize: 9, color: '#5A5650', fontWeight: 700, textTransform: 'uppercase', marginBottom: 3 }}>{row.label}</div>
                  <div style={{ fontSize: 12, color: '#CCC8C0', fontWeight: 600 }}>{row.value}</div>
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }} onClick={() => onSelect(result)}
                style={{
                  flex: 1, background: `linear-gradient(135deg, ${result.thumbnailColor}CC, ${result.thumbnailColor}88)`,
                  border: 'none', borderRadius: 9, padding: '9px 0',
                  color: '#070705', fontWeight: 700, fontSize: 12, cursor: 'pointer',
                }}>
                Analyse with pre-trained data →
              </motion.button>
              <motion.button whileHover={{ scale: 1.06 }} whileTap={{ scale: 0.94 }} onClick={reset}
                style={{
                  background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 9, padding: '9px 16px', color: '#8A8580', fontSize: 12, cursor: 'pointer', fontWeight: 600,
                }}>
                Try again
              </motion.button>
            </div>
          </div>
        </motion.div>
      ) : (
        /* Questions */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {Q.map((q, qi) => (
            <motion.div key={qi}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: qi * 0.1 }}
              style={{
                background: 'rgba(18,16,12,0.96)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 12, padding: '14px 16px',
                opacity: qi > 0 && !answers[qi - 1] ? 0.4 : 1,
              }}>
              <p style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 700, color: answers[qi] ? '#1D9E75' : '#CCC8C0' }}>
                {qi + 1}. {q.q}
                {answers[qi] && <span style={{ marginLeft: 8, fontSize: 11, color: '#1D9E75' }}>✓</span>}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {q.opts.map(opt => (
                  <motion.button key={opt.label} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.95 }}
                    onClick={() => { if (qi === 0 || answers[qi - 1]) setAnswer(qi, opt.scripts); }}
                    disabled={qi > 0 && !answers[qi - 1]}
                    style={{
                      background: answers[qi] === opt.scripts.join(',') ? 'rgba(29,158,117,0.22)' : 'rgba(255,255,255,0.05)',
                      border: `1px solid ${answers[qi] === opt.scripts.join(',') ? 'rgba(29,158,117,0.5)' : 'rgba(255,255,255,0.09)'}`,
                      borderRadius: 8, padding: '7px 14px', fontSize: 12,
                      color: answers[qi] === opt.scripts.join(',') ? '#1D9E75' : '#9A9590',
                      cursor: qi > 0 && !answers[qi - 1] ? 'not-allowed' : 'pointer', fontWeight: 600,
                    }}>
                    {opt.label}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Main OfflineSamplePicker ──────────────────────────────────────────────────
export const OfflineSamplePicker: React.FC<Props> = ({ onSelect }) => {
  const [tab, setTab] = useState<Tab>('library');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const handleSelect = (sample: OfflineSample) => {
    setSelectedId(sample.id);
    setTimeout(() => onSelect(sample), 280);
  };

  return (
    <div style={{ padding: '0 0 12px' }}>

      {/* ── Header banner ────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: -16 }} animate={{ opacity: 1, y: 0 }}
        style={{
          background: 'linear-gradient(135deg, rgba(29,158,117,0.10) 0%, transparent 100%)',
          border: '1px solid rgba(29,158,117,0.22)', borderRadius: 14,
          padding: '14px 18px', marginBottom: 20,
          display: 'flex', alignItems: 'center', gap: 14, backdropFilter: 'blur(12px)',
        }}>
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <div style={{
            width: 40, height: 40, borderRadius: '50%',
            background: 'rgba(29,158,117,0.15)', border: '1px solid rgba(29,158,117,0.35)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#1D9E75',
          }}>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round">
              <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
            </svg>
          </div>
          <motion.div animate={{ scale: [1, 1.35, 1], opacity: [0.35, 0, 0.35] }}
            transition={{ duration: 2.5, repeat: Infinity }}
            style={{ position: 'absolute', inset: -3, borderRadius: '50%', border: '1.5px solid rgba(29,158,117,0.3)' }} />
        </div>
        <div style={{ flex: 1 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: '#E5E0D8', fontFamily: '"Playfair Display", serif' }}>
              Offline Manuscript Intelligence
            </span>
            <span style={{ fontSize: 9, fontWeight: 700, background: 'rgba(29,158,117,0.2)',
                            color: '#1D9E75', padding: '1px 6px', borderRadius: 4,
                            border: '1px solid rgba(29,158,117,0.3)', letterSpacing: '.06em', textTransform: 'uppercase' }}>
              {OFFLINE_SAMPLES.length} SAMPLES
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11, color: '#6A6560', lineHeight: 1.5 }}>
            <strong style={{ color: '#1D9E75' }}>Instant scholarly analysis</strong> · Compare · Timeline view · Script dating — no internet required.
          </p>
        </div>
      </motion.div>

      {/* ── Tab bar ──────────────────────────────────── */}
      <div style={{
        display: 'flex', gap: 4, background: 'rgba(12,10,8,0.8)',
        border: '1px solid rgba(255,255,255,0.07)', borderRadius: 12,
        padding: 4, marginBottom: 20,
      }}>
        {TABS.map(t => (
          <motion.button key={t.id} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.96 }}
            onClick={() => setTab(t.id)}
            style={{
              flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              background: tab === t.id ? 'rgba(29,158,117,0.18)' : 'transparent',
              border: tab === t.id ? '1px solid rgba(29,158,117,0.35)' : '1px solid transparent',
              borderRadius: 9, padding: '8px 6px', cursor: 'pointer',
              color: tab === t.id ? '#1D9E75' : '#6A6560',
              fontSize: 11.5, fontWeight: tab === t.id ? 700 : 500,
              transition: 'all 0.22s ease',
            }}>
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d={t.icon}/>
            </svg>
            {t.label}
          </motion.button>
        ))}
      </div>

      {/* ── Tab content ──────────────────────────────── */}
      <AnimatePresence mode="wait">
        <motion.div key={tab}
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.22 }}>

          {tab === 'library' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
              {OFFLINE_SAMPLES.map((s, i) => (
                <div key={s.id} style={{ position: 'relative' }}>
                  <SampleCard sample={s} onSelect={() => handleSelect(s)} index={i} />
                  <AnimatePresence>
                    {selectedId === s.id && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        style={{
                          position: 'absolute', inset: 0, borderRadius: 18,
                          background: 'rgba(29,158,117,0.12)', border: '2px solid rgba(29,158,117,0.6)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center',
                        }}>
                        <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                          style={{ width: 48, height: 48, borderRadius: '50%', background: '#1D9E75',
                                   display: 'flex', alignItems: 'center', justifyContent: 'center',
                                   fontSize: 20, color: '#fff', boxShadow: '0 0 28px rgba(29,158,117,0.6)' }}>
                          ✓
                        </motion.div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}

          {tab === 'compare' && <CompareTab onSelect={handleSelect} />}
          {tab === 'timeline' && <TimelineTab onSelect={handleSelect} />}
          {tab === 'dating' && <DatingTab onSelect={handleSelect} />}

        </motion.div>
      </AnimatePresence>

      {/* Footer note */}
      <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
        style={{ textAlign: 'center', marginTop: 20, fontSize: 11, color: '#3A3530', lineHeight: 1.6 }}>
        Switch to <strong style={{ color: '#5A5550' }}>Online mode</strong> for live Gemini AI analysis of your own manuscripts.
      </motion.p>
    </div>
  );
};
