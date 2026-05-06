import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ScholarlyAnalysisResult,
  analyzePaleographicDating,
  PaleographicFeature,
  PaleographicDating
} from '../src/lib/openRouterWrapper';

// ─── Feature catalogue ────────────────────────────────────────────────────────

const FEATURE_CATEGORIES: {
  id: PaleographicFeature['category'];
  label: string;
  icon: string;
  examples: string[];
}[] = [
  {
    id: 'letterform',
    label: 'Letter Forms',
    icon: '𐌀',
    examples: [
      'Rounded letter bodies',
      'Angular letter bodies',
      'Open letterforms',
      'Closed letterforms',
      'Long descenders on consonants',
      'Square base strokes',
      'Cursive joining strokes',
      'Loop-less letters',
      'Fish-eye vowel markers',
    ],
  },
  {
    id: 'ligature',
    label: 'Ligatures & Conjuncts',
    icon: '⊕',
    examples: [
      'Complex consonant clusters',
      'Simplified ligature forms',
      'Archaic conjunct forms',
      'Post-base consonant position',
      'Stacked ligatures',
      'Horizontal ligature joining',
    ],
  },
  {
    id: 'punctuation',
    label: 'Punctuation & Markers',
    icon: '⁋',
    examples: [
      'Single daṇḍa (sentence end)',
      'Double daṇḍa',
      'Flower ornament separators',
      'Chapter markers present',
      'No punctuation used',
      'Numerical notation marks',
    ],
  },
  {
    id: 'layout',
    label: 'Layout & Format',
    icon: '▤',
    examples: [
      'Left margin alignment',
      'Wide inter-line spacing',
      'Narrow inter-line spacing',
      'Single-column layout',
      'Multi-column layout',
      'Ruling lines present',
      'No ruling lines',
      'Foliation numerals present',
    ],
  },
  {
    id: 'material',
    label: 'Material Features',
    icon: '📜',
    examples: [
      'Palm leaf prepared surface',
      'Incised lettering (no ink)',
      'Soot-based black ink',
      'Red ochre highlights',
      'Scribal corrections visible',
      'Original foliation style',
      'Worm/insect damage',
      'Water staining',
    ],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function weightColor(w: string) {
  if (w === 'strong')   return { bg: 'rgba(29,158,117,.15)',  color: '#1D9E75',  border: 'rgba(29,158,117,.3)'  };
  if (w === 'moderate') return { bg: 'rgba(245,166,35,.12)', color: '#F5A623', border: 'rgba(245,166,35,.3)'  };
  return                       { bg: 'rgba(90,86,80,.18)',    color: '#9A9590',  border: 'rgba(90,86,80,.3)'    };
}

function priorityColor(p: string) {
  if (p === 'high')   return { bg: 'rgba(226,75,74,.12)',   color: '#E24B4A', border: 'rgba(226,75,74,.3)'   };
  if (p === 'medium') return { bg: 'rgba(245,166,35,.12)', color: '#F5A623', border: 'rgba(245,166,35,.3)'  };
  return                     { bg: 'rgba(90,86,80,.15)',    color: '#9A9590',  border: 'rgba(90,86,80,.25)'   };
}

function confidenceColor(v: number) {
  if (v >= 0.75) return '#1D9E75';
  if (v >= 0.5)  return '#F5A623';
  return '#E24B4A';
}

function Badge({ label, style }: { label: string; style: { bg: string; color: string; border: string } }) {
  return (
    <span style={{
      fontSize: 10, fontWeight: 700, letterSpacing: '.07em',
      textTransform: 'uppercase', padding: '3px 9px', borderRadius: 99,
      background: style.bg, color: style.color, border: `1px solid ${style.border}`,
      flexShrink: 0,
    }}>
      {label}
    </span>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

interface PaleographicDatingScreenProps {
  initialScriptType?: string;
}

export const PaleographicDatingScreen: React.FC<PaleographicDatingScreenProps> = ({
  initialScriptType = '',
}) => {
  const [features, setFeatures]             = useState<PaleographicFeature[]>([]);
  const [scriptType, setScriptType]         = useState(initialScriptType);
  const [region, setRegion]                 = useState('');
  const [material, setMaterial]             = useState('');
  const [notes, setNotes]                   = useState('');
  const [customFeature, setCustomFeature]   = useState('');
  const [customCategory, setCustomCategory] = useState<PaleographicFeature['category']>('letterform');
  const [result, setResult]                 = useState<PaleographicDating | null>(null);
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState<string | null>(null);

  const isSelected = (desc: string) => features.some(f => f.description === desc);

  const addFeature = (category: PaleographicFeature['category'], description: string) => {
    if (isSelected(description)) return;
    setFeatures(prev => [...prev, { category, description }]);
  };

  const removeFeature = (index: number) =>
    setFeatures(prev => prev.filter((_, i) => i !== index));

  const toggleFeature = (cat: PaleographicFeature['category'], desc: string) => {
    if (isSelected(desc)) {
      removeFeature(features.findIndex(f => f.description === desc));
    } else {
      addFeature(cat, desc);
    }
  };

  const handleSubmit = async () => {
    if (features.length === 0 || !scriptType) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const dating = await analyzePaleographicDating(features, scriptType, region, material, notes);
      setResult(dating);
    } catch (err: any) {
      setError(err.message ?? 'Analysis failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 80px' }}>

      {/* ── Page header ──────────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center', padding: '40px 0 32px' }}
      >
        <h2 style={{
          fontFamily: 'Playfair Display, serif', fontSize: 'clamp(28px,5vw,46px)',
          fontWeight: 700, margin: '0 0 10px', color: '#F5A623',
        }}>
          Paleographic Dating Assistant
        </h2>
        <p style={{ fontSize: 16, color: '#9A9590', margin: 0 }}>
          Select observed script features to generate a peer-publication–grade date estimate
        </p>
      </motion.div>

      {/* ── Script context card ─────────────────────────────────── */}
      <div className="pd-card" style={{ marginBottom: 20 }}>
        <div className="pd-card-header">
          <span className="pd-card-icon">⚙️</span>
          <h3 className="pd-card-title">Script Context</h3>
        </div>
        <div className="pd-form-3col">
          {/* Script type */}
          <div className="pd-form-group">
            <label className="pd-label">Script Type <span style={{ color: '#F5A623' }}>*</span></label>
            <select
              id="pd-script-type"
              className="pd-input pd-select"
              value={scriptType}
              onChange={e => setScriptType(e.target.value)}
            >
              <option value="">Select script…</option>
              <option value="Tamil-Brahmi">Tamil-Brahmi</option>
              <option value="Grantha">Grantha</option>
              <option value="Vattezhuthu">Vattezhuthu</option>
              <option value="Medieval Tamil">Medieval Tamil</option>
              <option value="Tamil">Tamil</option>
              <option value="Malayalam">Malayalam</option>
              <option value="Ge'ez">Ge'ez (Ethiopic)</option>
              <option value="Kannada">Kannada</option>
              <option value="Telugu">Telugu</option>
              <option value="Sinhala">Sinhala</option>
              <option value="Devanagari">Devanagari</option>
              <option value="Other">Other</option>
            </select>
          </div>

          {/* Region */}
          <div className="pd-form-group">
            <label className="pd-label">Region</label>
            <input
              id="pd-region"
              type="text"
              className="pd-input"
              placeholder="e.g. Tamil Nadu, South India"
              value={region}
              onChange={e => setRegion(e.target.value)}
            />
          </div>

          {/* Material */}
          <div className="pd-form-group">
            <label className="pd-label">Material</label>
            <select
              id="pd-material"
              className="pd-input pd-select"
              value={material}
              onChange={e => setMaterial(e.target.value)}
            >
              <option value="">Select material…</option>
              <option value="palm leaf">Palm Leaf</option>
              <option value="stone inscription">Stone Inscription</option>
              <option value="copper plate">Copper Plate</option>
              <option value="paper">Paper</option>
              <option value="papyrus">Papyrus</option>
              <option value="vellum">Vellum</option>
            </select>
          </div>
        </div>
      </div>

      {/* ── Feature picker ──────────────────────────────────────── */}
      <div className="pd-card" style={{ marginBottom: 20 }}>
        <div className="pd-card-header">
          <span className="pd-card-icon">🔍</span>
          <div>
            <h3 className="pd-card-title">Observed Features</h3>
            <p style={{ margin: '3px 0 0', fontSize: 13, color: '#9A9590' }}>
              Click features you can directly observe in the manuscript
            </p>
          </div>
        </div>

        {FEATURE_CATEGORIES.map(cat => (
          <div key={cat.id} className="pd-feature-category">
            <h4 className="pd-category-label">
              <span className="pd-category-icon">{cat.icon}</span>
              {cat.label}
            </h4>
            <div className="pd-pill-grid">
              {cat.examples.map(ex => {
                const sel = isSelected(ex);
                return (
                  <button
                    key={ex}
                    id={`pd-pill-${ex.replace(/\W+/g, '-').toLowerCase()}`}
                    className={`pd-pill ${sel ? 'pd-pill-active' : ''}`}
                    onClick={() => toggleFeature(cat.id, ex)}
                    type="button"
                  >
                    {sel && <span className="pd-pill-check">✓</span>}
                    {ex}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* Custom feature row */}
        <div className="pd-custom-row">
          <select
            id="pd-custom-cat"
            className="pd-input pd-select pd-custom-cat"
            value={customCategory}
            onChange={e => setCustomCategory(e.target.value as PaleographicFeature['category'])}
          >
            {FEATURE_CATEGORIES.map(c => (
              <option key={c.id} value={c.id}>{c.label}</option>
            ))}
          </select>
          <input
            id="pd-custom-feature"
            type="text"
            className="pd-input pd-custom-input"
            placeholder="Add custom observed feature…"
            value={customFeature}
            onChange={e => setCustomFeature(e.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && customFeature.trim()) {
                addFeature(customCategory, customFeature.trim());
                setCustomFeature('');
              }
            }}
          />
          <button
            id="pd-custom-add"
            type="button"
            className="pd-btn-add"
            onClick={() => {
              if (customFeature.trim()) {
                addFeature(customCategory, customFeature.trim());
                setCustomFeature('');
              }
            }}
          >
            + Add
          </button>
        </div>
      </div>

      {/* ── Selected features chip list ─────────────────────────── */}
      <AnimatePresence>
        {features.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.3 }}
            className="pd-card pd-selected-card"
            style={{ marginBottom: 20 }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
              <span className="pd-section-label" style={{ margin: 0 }}>
                {features.length} Feature{features.length !== 1 ? 's' : ''} Selected
              </span>
              <button
                type="button"
                style={{ fontSize: 11, color: '#9A9590', background: 'none', border: 'none', cursor: 'pointer' }}
                onClick={() => setFeatures([])}
              >
                Clear all
              </button>
            </div>
            <div className="pd-selected-list">
              {features.map((f, i) => (
                <motion.div
                  key={`${f.category}-${f.description}`}
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.85 }}
                  className="pd-selected-item"
                >
                  <span className="pd-cat-badge">{f.category}</span>
                  <span className="pd-selected-desc">{f.description}</span>
                  <button
                    type="button"
                    className="pd-remove-btn"
                    onClick={() => removeFeature(i)}
                    aria-label={`Remove ${f.description}`}
                  >×</button>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Additional notes ────────────────────────────────────── */}
      <div className="pd-card" style={{ marginBottom: 20 }}>
        <label className="pd-label">Additional Observations</label>
        <textarea
          id="pd-notes"
          className="pd-input pd-textarea"
          rows={3}
          placeholder="Any other features, unusual characteristics, or contextual notes…"
          value={notes}
          onChange={e => setNotes(e.target.value)}
        />
      </div>

      {/* ── Error ───────────────────────────────────────────────── */}
      {error && (
        <div className="sc-error-msg" style={{ marginBottom: 20 }}>
          <span>⚠</span> {error}
        </div>
      )}

      {/* ── Submit button ───────────────────────────────────────── */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
        <button
          id="pd-submit-btn"
          className="btn-gold"
          style={{ fontSize: 16, padding: '14px 52px', minWidth: 300 }}
          onClick={handleSubmit}
          disabled={features.length === 0 || !scriptType || loading}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,.2)', borderTop: '2px solid #0A0A0B', borderRadius: '50%' }}
              />
              Analyzing paleographic features…
            </span>
          ) : (
            <span>🏺 Generate Date Estimate ({features.length} feature{features.length !== 1 ? 's' : ''})</span>
          )}
        </button>
      </div>

      {/* ════════════════════════════════════════════════════════════
           RESULTS
         ════════════════════════════════════════════════════════════ */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
          >

            {/* ── Hero date card ─────────────────────────────────── */}
            <div className="pd-hero-card">
              <div className="pd-date-range">
                <span className="pd-date-year">{result.date_range.earliest_year}</span>
                <span className="pd-date-sep">—</span>
                <span className="pd-date-year">{result.date_range.latest_year}</span>
                <span className="pd-date-unit">CE</span>
              </div>
              <p className="pd-best-estimate">Best estimate: c. {result.date_range.best_estimate_year} CE</p>
              <p className="pd-period-name">{result.date_range.period_name}</p>

              {/* Confidence bar */}
              <div className="pd-conf-row">
                <span style={{ fontSize: 12, color: '#9A9590' }}>Dating confidence</span>
                <div className="pd-conf-track">
                  <motion.div
                    className="pd-conf-fill"
                    initial={{ width: 0 }}
                    animate={{ width: `${result.date_range.confidence * 100}%` }}
                    transition={{ duration: 1, delay: 0.4 }}
                    style={{ background: confidenceColor(result.date_range.confidence) }}
                  />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: confidenceColor(result.date_range.confidence) }}>
                  {Math.round(result.date_range.confidence * 100)}%
                </span>
              </div>
            </div>

            {/* ── Publication statement ──────────────────────────── */}
            <div className="pd-pub-card">
              <p className="pd-pub-label">For Publication</p>
              <p className="pd-pub-statement">"{result.publication_date_statement}"</p>
            </div>

            {/* ── Feature analysis table ─────────────────────────── */}
            <div className="pd-section-card">
              <h3 className="pd-section-title">📊 Feature Analysis</h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="pd-table">
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>Dating Implication</th>
                      <th>Attested Range</th>
                      <th>Weight</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.feature_analysis.map((f, i) => (
                      <motion.tr
                        key={i}
                        initial={{ opacity: 0, x: -16 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.04 }}
                      >
                        <td style={{ fontWeight: 600, color: '#F0EDE8' }}>
                          {f.feature}
                          {f.regional_variation && f.regional_variation !== 'no' && (
                            <span style={{ display: 'block', fontSize: 11, color: '#9A9590', fontWeight: 400 }}>
                              ⚑ regionally variable
                            </span>
                          )}
                        </td>
                        <td style={{ fontSize: 13, color: '#9A9590', lineHeight: 1.5 }}>{f.dating_implication}</td>
                        <td style={{ whiteSpace: 'nowrap', fontSize: 12, color: '#C89A3A' }}>
                          {f.earliest_attested}–{f.latest_attested} CE
                        </td>
                        <td><Badge label={f.weight} style={weightColor(f.weight)} /></td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* ── Early vs late markers ──────────────────────────── */}
            <div className="pd-markers-grid">
              {/* Early */}
              <div className="pd-marker-card pd-marker-early">
                <h4 className="pd-marker-title pd-early-title">⬆ Early Markers</h4>
                {result.early_markers.length === 0
                  ? <p style={{ fontSize: 13, color: '#5A5650', margin: 0 }}>None identified</p>
                  : result.early_markers.map((m, i) => (
                    <div key={i} className="pd-marker-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#F0EDE8', flex: 1 }}>{m.feature}</span>
                        <Badge label={m.weight} style={weightColor(m.weight)} />
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9A9590' }}>{m.suggests}</p>
                      {m.exemplar && m.exemplar !== 'unknown' && (
                        <p style={{ margin: '3px 0 0', fontSize: 11, color: '#5A5650', fontStyle: 'italic' }}>cf. {m.exemplar}</p>
                      )}
                    </div>
                  ))
                }
              </div>

              {/* Late */}
              <div className="pd-marker-card pd-marker-late">
                <h4 className="pd-marker-title pd-late-title">⬇ Late Markers</h4>
                {result.late_markers.length === 0
                  ? <p style={{ fontSize: 13, color: '#5A5650', margin: 0 }}>None identified</p>
                  : result.late_markers.map((m, i) => (
                    <div key={i} className="pd-marker-item">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <span style={{ fontSize: 13, fontWeight: 600, color: '#F0EDE8', flex: 1 }}>{m.feature}</span>
                        <Badge label={m.weight} style={weightColor(m.weight)} />
                      </div>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9A9590' }}>{m.suggests}</p>
                      {m.exemplar && m.exemplar !== 'unknown' && (
                        <p style={{ margin: '3px 0 0', fontSize: 11, color: '#5A5650', fontStyle: 'italic' }}>cf. {m.exemplar}</p>
                      )}
                    </div>
                  ))
                }
              </div>
            </div>

            {/* ── Conflicting evidence ───────────────────────────── */}
            {result.conflicting_evidence.length > 0 && (
              <div className="pd-section-card">
                <h3 className="pd-section-title">⚡ Conflicting Evidence</h3>
                {result.conflicting_evidence.map((c, i) => (
                  <div key={i} className="pd-conflict-item">
                    <div className="pd-conflict-vs">
                      <span className="pd-conflict-feat">{c.feature_a}</span>
                      <span style={{ fontSize: 12, color: '#5A5650', flexShrink: 0 }}>vs.</span>
                      <span className="pd-conflict-feat">{c.feature_b}</span>
                    </div>
                    <p style={{ margin: '8px 0 4px', fontSize: 13, color: '#F0EDE8' }}><strong>Resolution:</strong> {c.resolution}</p>
                    <p style={{ margin: 0, fontSize: 12, color: '#9A9590' }}>Impact: {c.impact_on_dating}</p>
                  </div>
                ))}
              </div>
            )}

            {/* ── Comparable manuscripts ─────────────────────────── */}
            {result.comparable_manuscripts.length > 0 && (
              <div className="pd-section-card">
                <h3 className="pd-section-title">📚 Comparable Dated Manuscripts</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {result.comparable_manuscripts.map((m, i) => (
                    <motion.div key={i} whileHover={{ x: 4 }} className="pd-comparable-item">
                      <div className="pd-comparable-header">
                        <span className="pd-comparable-name">{m.name}</span>
                        <span className="pd-comparable-date">{m.date}</span>
                      </div>
                      <p style={{ margin: '4px 0 2px', fontSize: 12, color: '#9A9590' }}>{m.repository}</p>
                      <p style={{ margin: '3px 0 2px', fontSize: 13, color: '#F0EDE8', lineHeight: 1.5 }}>{m.similarity}</p>
                      <p style={{ margin: 0, fontSize: 11, color: '#5A5650', fontStyle: 'italic' }}>{m.date_utility}</p>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* ── Material dating ────────────────────────────────── */}
            <div className="pd-two-col">
              <div className="pd-section-card">
                <h3 className="pd-section-title">🪨 Material Dating</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  {result.material_dating.material_consistent_with_date
                    ? <span className="sc-fits-badge sc-fits-yes">Material consistent ✓</span>
                    : <span className="sc-fits-badge sc-fits-no">Material inconsistency ✗</span>
                  }
                </div>
                <p style={{ fontSize: 14, color: '#F0EDE8', lineHeight: 1.6, margin: '0 0 10px' }}>
                  {result.material_dating.material_notes}
                </p>
                <p style={{ fontSize: 13, color: '#9A9590', lineHeight: 1.5, margin: 0 }}>
                  {result.material_dating.preservation_implications}
                </p>
              </div>

              <div className="pd-section-card">
                <h3 className="pd-section-title">⚖️ Methodology</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div className="sc-row-item">
                    <span className="sc-row-label">Primary method</span>
                    <span className="sc-row-value" style={{ textTransform: 'capitalize' }}>{result.dating_methodology.primary_method}</span>
                  </div>
                  {result.dating_methodology.secondary_methods.map((m, i) => (
                    <div key={i} className="sc-row-item">
                      <span className="sc-row-label">Secondary {i + 1}</span>
                      <span className="sc-row-value" style={{ textTransform: 'capitalize' }}>{m}</span>
                    </div>
                  ))}
                </div>
                <p style={{ marginTop: 14, fontSize: 13, color: '#9A9590', lineHeight: 1.55 }}>
                  <strong style={{ color: '#F0EDE8' }}>Reliability:</strong> {result.dating_methodology.reliability_assessment}
                </p>
              </div>
            </div>

            {/* ── Recommended tests ──────────────────────────────── */}
            <div className="pd-section-card">
              <h3 className="pd-section-title">🔬 Recommended Further Tests</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {result.recommended_tests.map((t, i) => (
                  <motion.div key={i} whileHover={{ x: 4 }} className="pd-test-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                      <span style={{ fontSize: 14, fontWeight: 700, color: '#F0EDE8', flex: 1 }}>{t.test}</span>
                      <Badge label={t.priority} style={priorityColor(t.priority)} />
                    </div>
                    <div className="pd-test-details">
                      <div className="sc-row-item">
                        <span className="sc-row-label">Precision</span>
                        <span className="sc-row-value">{t.expected_precision}</span>
                      </div>
                      <div className="sc-row-item">
                        <span className="sc-row-label">Est. cost</span>
                        <span className="sc-row-value">{t.estimated_cost}</span>
                      </div>
                      <div className="sc-row-item" style={{ borderBottom: 'none' }}>
                        <span className="sc-row-label">Institution</span>
                        <span className="sc-row-value">{t.institution}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* ── Scholarly consensus ────────────────────────────── */}
            <div className="sc-integration-note">
              <p className="sc-integration-label">📖 Scholarly Consensus</p>
              <p style={{ margin: 0, fontSize: 14, color: '#F0EDE8', lineHeight: 1.75, fontStyle: 'italic' }}>
                "{result.scholarly_consensus}"
              </p>
            </div>

            {/* ── Limitations ─────────────────────────────────────── */}
            <div className="pd-limitations-card">
              <p className="pd-limitations-label">⚠ Methodology Limitations</p>
              <p style={{ margin: 0, fontSize: 14, color: '#9A9590', lineHeight: 1.7 }}>
                {result.dating_methodology.limitations}
              </p>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
