import React, { useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  compareManuscripts,
  analyzeManuscript,
  performPreAnalysis,
  runImageGatekeeperCheck,
  ScholarlyAnalysisResult,
  ComparativeAnalysis,
} from '../src/lib/openRouterWrapper';
import { fileToBase64 } from '../utils/fileUtils';

// ─── Helpers ────────────────────────────────────────────────────────────────

function pct(v: number) { return `${Math.round(v * 100)}%`; }

function scoreColor(n: number, max = 1): string {
  const ratio = max === 1 ? n : n / max;
  if (ratio >= 0.75) return '#1D9E75';
  if (ratio >= 0.50) return '#F5A623';
  return '#E24B4A';
}

function BoolBadge({ value, labelTrue = 'Yes', labelFalse = 'No' }: { value: boolean; labelTrue?: string; labelFalse?: string }) {
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, letterSpacing: '.04em',
      padding: '2px 9px', borderRadius: 99,
      background: value ? 'rgba(29,158,117,.18)' : 'rgba(226,75,74,.15)',
      color: value ? '#1D9E75' : '#E24B4A',
      border: `1px solid ${value ? 'rgba(29,158,117,.35)' : 'rgba(226,75,74,.3)'}`,
    }}>
      {value ? labelTrue : labelFalse}
    </span>
  );
}

function TagList({ items, limit = 4 }: { items: string[]; limit?: number }) {
  const shown = items.slice(0, limit);
  const rest  = items.length - shown.length;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
      {shown.map((t, i) => (
        <span key={i} style={{
          fontSize: 11, padding: '2px 10px', borderRadius: 99,
          background: 'rgba(245,166,35,.1)', border: '1px solid rgba(245,166,35,.25)',
          color: '#F5A623',
        }}>{t}</span>
      ))}
      {rest > 0 && (
        <span style={{ fontSize: 11, color: '#5A5650', lineHeight: '20px' }}>+{rest} more</span>
      )}
    </div>
  );
}

// ─── Mini ring gauge ─────────────────────────────────────────────────────────

function Ring({ value, size = 80 }: { value: number; size?: number }) {
  const r = (size - 12) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(Math.max(value, 0), 1);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={8}/>
      <circle
        cx={size/2} cy={size/2} r={r} fill="none"
        stroke={scoreColor(value)} strokeWidth={8}
        strokeDasharray={`${dash} ${circ}`}
        strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  );
}

// ─── Probability card ─────────────────────────────────────────────────────────

function ProbabilityCard({ label, probability, evidence }: {
  label: string; probability: number; evidence: string[];
}) {
  return (
    <motion.div
      whileHover={{ y: -4 }}
      style={{
        background: 'rgba(26,26,30,.9)', border: '1px solid rgba(245,166,35,.18)',
        borderTop: '3px solid rgba(245,166,35,.5)', borderRadius: 14,
        padding: '20px 18px', flex: 1, minWidth: 180,
      }}
    >
      <p style={{ fontSize: 12, fontWeight: 600, color: '#9A9590', margin: '0 0 12px', textTransform: 'uppercase', letterSpacing: '.06em' }}>{label}</p>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
        <Ring value={probability} size={72} />
        <span style={{ fontFamily: 'Playfair Display, serif', fontSize: 28, fontWeight: 700, color: scoreColor(probability) }}>
          {pct(probability)}
        </span>
      </div>
      {evidence.length > 0 && (
        <ul style={{ margin: 0, paddingLeft: 14, fontSize: 12, color: '#9A9590', lineHeight: 1.65 }}>
          {evidence.slice(0, 3).map((e, i) => <li key={i}>{e}</li>)}
        </ul>
      )}
    </motion.div>
  );
}

// ─── Slot: one manuscript upload + analysis ───────────────────────────────────

interface SlotState {
  imageUrl: string | null;
  imageBase64: string | null;
  mimeType: string;
  analysis: ScholarlyAnalysisResult | null;
  status: 'idle' | 'loading' | 'done' | 'error';
  error: string | null;
}

const EMPTY_SLOT: SlotState = {
  imageUrl: null, imageBase64: null, mimeType: 'image/jpeg',
  analysis: null, status: 'idle', error: null,
};

function ManuscriptSlot({
  label, slot, onSlotChange,
}: {
  label: string;
  slot: SlotState;
  onSlotChange: (s: SlotState) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = useCallback(async (file: File) => {
    const valid = ['image/png', 'image/jpeg', 'image/webp', 'image/tiff'];
    if (!valid.includes(file.type)) return;

    const { base64Data, mimeType } = await fileToBase64(file);
    const url = URL.createObjectURL(file);
    onSlotChange({ ...EMPTY_SLOT, imageUrl: url, imageBase64: base64Data, mimeType, status: 'loading' });

    try {
      const [gk, pre] = await Promise.all([
        runImageGatekeeperCheck(base64Data, mimeType),
        performPreAnalysis(base64Data, mimeType),
      ]);
      if (!gk.safe_to_analyze) throw new Error(gk.rejection_reason || 'Image rejected by gatekeeper');

      const result = await analyzeManuscript(base64Data, mimeType, 'normal');
      onSlotChange({ imageUrl: url, imageBase64: base64Data, mimeType, analysis: result, status: 'done', error: null });
    } catch (e: any) {
      onSlotChange({ imageUrl: url, imageBase64: base64Data, mimeType, analysis: null, status: 'error', error: e.message || 'Analysis failed' });
    }
  }, [onSlotChange]);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault(); setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processFile(file);
  }, [processFile]);

  return (
    <div style={{
      flex: 1, minWidth: 0,
      background: 'rgba(26,26,30,.85)', border: '1px solid rgba(245,166,35,.2)',
      borderRadius: 16, overflow: 'hidden',
    }}>
      {/* Header */}
      <div style={{
        padding: '16px 20px', borderBottom: '1px solid rgba(245,166,35,.12)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <h3 style={{ margin: 0, fontFamily: 'Playfair Display, serif', fontSize: 18, color: '#F5A623' }}>
          {label}
        </h3>
        {slot.imageUrl && (
          <button
            onClick={() => onSlotChange({ ...EMPTY_SLOT })}
            style={{ fontSize: 11, padding: '4px 12px', borderRadius: 8, border: '1px solid rgba(226,75,74,.4)', background: 'transparent', color: '#E24B4A', cursor: 'pointer' }}
          >
            Clear
          </button>
        )}
      </div>

      {/* Drop zone / preview */}
      <motion.div
        animate={{
          borderColor: dragging ? 'rgba(245,166,35,.8)' : 'transparent',
          backgroundColor: dragging ? 'rgba(245,166,35,.05)' : 'transparent',
        }}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
        onClick={() => !slot.imageUrl && inputRef.current?.click()}
        style={{
          minHeight: 220, display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: slot.imageUrl ? 'default' : 'pointer',
          borderRadius: 2, margin: 16, border: '2px dashed rgba(245,166,35,.2)',
          overflow: 'hidden', position: 'relative',
        }}
      >
        <input ref={inputRef} type="file" accept="image/*" className="hidden"
          onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }} />

        {!slot.imageUrl && (
          <div style={{ textAlign: 'center', color: '#5A5650' }}>
            <div style={{ fontSize: 40, marginBottom: 8 }}>📜</div>
            <p style={{ margin: '0 0 4px', fontSize: 14, color: '#9A9590' }}>Drop image or click</p>
            <p style={{ margin: 0, fontSize: 12 }}>PNG · JPG · WEBP</p>
          </div>
        )}

        {slot.imageUrl && (
          <img src={slot.imageUrl} alt={label} style={{ width: '100%', height: 220, objectFit: 'contain' }} />
        )}
      </motion.div>

      {/* Status */}
      <div style={{ padding: '0 20px 16px' }}>
        {slot.status === 'loading' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, color: '#F5A623', fontSize: 13 }}>
            <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
              style={{ width: 16, height: 16, border: '2px solid rgba(245,166,35,.3)', borderTop: '2px solid #F5A623', borderRadius: '50%' }}
            />
            Analysing manuscript…
          </div>
        )}
        {slot.status === 'done' && slot.analysis && (
          <div style={{ fontSize: 12, color: '#1D9E75', display: 'flex', alignItems: 'center', gap: 6 }}>
            <span>✓</span>
            <span>{slot.analysis.script_analysis?.language} · {slot.analysis.script_analysis?.script_name} · {slot.analysis.dating?.best_estimate} CE</span>
          </div>
        )}
        {slot.status === 'error' && (
          <p style={{ fontSize: 12, color: '#E24B4A', margin: 0 }}>{slot.error}</p>
        )}
      </div>
    </div>
  );
}

// ─── Comparison result panels ─────────────────────────────────────────────────

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div style={{
      background: 'rgba(26,26,30,.85)', border: '1px solid rgba(245,166,35,.15)',
      borderRadius: 14, padding: '20px 22px',
    }}>
      <h4 style={{ fontFamily: 'Playfair Display, serif', fontSize: 15, color: '#F5A623', margin: '0 0 14px' }}>{title}</h4>
      {children}
    </div>
  );
}

function RowItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: '1px solid rgba(245,166,35,.07)' }}>
      <span style={{ fontSize: 13, color: '#9A9590' }}>{label}</span>
      <span style={{ fontSize: 13, fontWeight: 600, color: '#F0EDE8', textAlign: 'right', maxWidth: '60%' }}>{value}</span>
    </div>
  );
}

// ─── Main CompareScreen ───────────────────────────────────────────────────────

export const CompareScreen: React.FC = () => {
  const [slotA, setSlotA] = useState<SlotState>(EMPTY_SLOT);
  const [slotB, setSlotB] = useState<SlotState>(EMPTY_SLOT);
  const [result, setResult] = useState<ComparativeAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]   = useState<string | null>(null);

  const canCompare = slotA.status === 'done' && slotB.status === 'done' && !loading;

  const handleCompare = async () => {
    if (!slotA.analysis || !slotB.analysis) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const comparison = await compareManuscripts(slotA.analysis, slotB.analysis);
      setResult(comparison);
    } catch (e: any) {
      setError(e.message || 'Comparison failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 80px' }}>

      {/* Page heading */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center', padding: '40px 0 32px' }}
      >
        <h2 style={{ fontFamily: 'Playfair Display, serif', fontSize: 'clamp(28px,5vw,46px)', fontWeight: 700, margin: '0 0 10px', color: '#F5A623' }}>
          Comparative Analysis
        </h2>
        <p style={{ fontSize: 16, color: '#9A9590', margin: 0 }}>
          Upload two manuscripts to discover paleographic, linguistic and provenance relationships
        </p>
      </motion.div>

      {/* Two upload slots */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
        <ManuscriptSlot label="Manuscript A" slot={slotA} onSlotChange={setSlotA as any} />
        <ManuscriptSlot label="Manuscript B" slot={slotB} onSlotChange={setSlotB as any} />
      </div>

      {/* Compare button */}
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
        <button
          className="btn-gold"
          onClick={handleCompare}
          disabled={!canCompare}
          style={{ fontSize: 16, padding: '14px 48px', minWidth: 240 }}
        >
          {loading ? (
            <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,.2)', borderTop: '2px solid #0A0A0B', borderRadius: '50%' }}
              />
              Comparing…
            </span>
          ) : 'Compare Manuscripts'}
        </button>
      </div>

      {error && (
        <p style={{ textAlign: 'center', color: '#E24B4A', marginBottom: 24 }}>{error}</p>
      )}

      {/* Results */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
          >

            {/* ── Overall score hero */}
            <div style={{
              background: 'rgba(26,26,30,.9)', border: '1px solid rgba(245,166,35,.25)',
              borderRadius: 20, padding: '36px 24px', textAlign: 'center',
              boxShadow: '0 0 40px rgba(245,166,35,.06)',
            }}>
              <p style={{ margin: '0 0 8px', fontSize: 13, color: '#9A9590', textTransform: 'uppercase', letterSpacing: '.1em', fontWeight: 600 }}>Overall Similarity</p>
              <motion.p
                initial={{ opacity: 0, scale: .6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: .3, duration: .6, type: 'spring' }}
                style={{
                  fontFamily: 'Playfair Display, serif',
                  fontSize: 'clamp(56px, 10vw, 88px)',
                  fontWeight: 700,
                  margin: '0 0 6px',
                  color: scoreColor(result.overall_similarity_score, 100),
                  lineHeight: 1,
                }}
              >
                {result.overall_similarity_score}<span style={{ fontSize: '0.5em' }}>%</span>
              </motion.p>
              <p style={{ margin: 0, fontSize: 14, color: '#9A9590' }}>
                Confidence: <span style={{ color: '#F5A623', fontWeight: 600 }}>{pct(result.confidence_in_assessment)}</span>
              </p>
            </div>

            {/* ── Probability cards row */}
            <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap' }}>
              <ProbabilityCard label="Same Scribe"       probability={result.same_scribe.probability}      evidence={result.same_scribe.evidence_for} />
              <ProbabilityCard label="Same Workshop"     probability={result.same_workshop.probability}    evidence={result.same_workshop.evidence} />
              <ProbabilityCard label="Same Document Set" probability={result.same_document_set.probability} evidence={result.same_document_set.evidence} />
            </div>

            {/* ── Grid of comparison cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 16 }}>

              {/* Chronological */}
              <SectionCard title="⏳ Chronological Relationship">
                <RowItem label="Assessment" value={result.chronological_relationship.assessment} />
                <RowItem label="Est. gap" value={result.chronological_relationship.estimated_gap_years > 0
                  ? `~${result.chronological_relationship.estimated_gap_years} years` : 'Contemporary'} />
                <RowItem label="Confidence" value={
                  <span style={{ color: scoreColor(result.chronological_relationship.confidence) }}>
                    {pct(result.chronological_relationship.confidence)}
                  </span>} />
                <p style={{ fontSize: 12, color: '#9A9590', margin: '10px 0 0', lineHeight: 1.6 }}>
                  {result.chronological_relationship.reasoning}
                </p>
              </SectionCard>

              {/* Script comparison */}
              <SectionCard title="✒️ Script Comparison">
                <RowItem label="Script similarity" value={
                  <span style={{ color: scoreColor(result.script_comparison.similarity_score, 100) }}>
                    {result.script_comparison.similarity_score}%
                  </span>} />
                <RowItem label="Regional consistent" value={<BoolBadge value={result.script_comparison.regional_consistency} />} />
                <RowItem label="Period consistent"   value={<BoolBadge value={result.script_comparison.period_consistency} />} />
                {result.script_comparison.shared_letterforms.length > 0 && (
                  <><p style={{ fontSize: 12, color: '#5A5650', margin: '10px 0 2px' }}>Shared letterforms</p>
                  <TagList items={result.script_comparison.shared_letterforms} /></>
                )}
                {result.script_comparison.divergent_letterforms.length > 0 && (
                  <><p style={{ fontSize: 12, color: '#5A5650', margin: '10px 0 2px' }}>Divergent letterforms</p>
                  <TagList items={result.script_comparison.divergent_letterforms} /></>
                )}
              </SectionCard>

              {/* Linguistic */}
              <SectionCard title="📖 Linguistic Comparison">
                <RowItem label="Same dialect"          value={<BoolBadge value={result.linguistic_comparison.same_dialect} />} />
                <RowItem label="Register match"        value={result.linguistic_comparison.register_match} />
                <RowItem label="Loanword pattern match" value={<BoolBadge value={result.linguistic_comparison.loanword_pattern_match} />} />
                {result.linguistic_comparison.shared_vocabulary.length > 0 && (
                  <><p style={{ fontSize: 12, color: '#5A5650', margin: '10px 0 2px' }}>Shared vocabulary</p>
                  <TagList items={result.linguistic_comparison.shared_vocabulary} /></>
                )}
              </SectionCard>

              {/* Physical */}
              <SectionCard title="🪨 Physical Comparison">
                <RowItem label="Same material"  value={<BoolBadge value={result.physical_comparison.same_material} />} />
                <RowItem label="Same ink type"  value={<BoolBadge value={result.physical_comparison.same_ink_type} />} />
                <RowItem label="Similar condition" value={<BoolBadge value={result.physical_comparison.similar_condition} />} />
                <p style={{ fontSize: 12, color: '#9A9590', margin: '10px 0 0', lineHeight: 1.6 }}>
                  {result.physical_comparison.notes}
                </p>
              </SectionCard>

              {/* Content */}
              <SectionCard title="📝 Content Comparison">
                <RowItem label="Related subject matter"  value={<BoolBadge value={result.content_comparison.related_subject_matter} />} />
                <RowItem label="Complementary content"   value={<BoolBadge value={result.content_comparison.complementary_content} />} />
                <RowItem label="Continuation possible"   value={<BoolBadge value={result.content_comparison.continuation_possible} />} />
                {result.content_comparison.shared_topics.length > 0 && (
                  <><p style={{ fontSize: 12, color: '#5A5650', margin: '10px 0 2px' }}>Shared topics</p>
                  <TagList items={result.content_comparison.shared_topics} /></>
                )}
              </SectionCard>

              {/* Provenance */}
              <SectionCard title="🗺️ Provenance Comparison">
                <RowItem label="Compatible origins"      value={<BoolBadge value={result.provenance_comparison.compatible_origins} />} />
                <RowItem label="Likely same institution" value={<BoolBadge value={result.provenance_comparison.likely_same_institution} />} />
                <RowItem label="Institution type"        value={result.provenance_comparison.institution_type} />
                <RowItem label="Geographic consistent"   value={<BoolBadge value={result.provenance_comparison.geographic_consistency} />} />
              </SectionCard>
            </div>

            {/* ── Scholarly assessment */}
            <SectionCard title="🎓 Scholarly Assessment">
              <p style={{ fontSize: 15, color: '#F0EDE8', lineHeight: 1.75, margin: '0 0 16px', fontStyle: 'italic' }}>
                "{result.relationship_summary}"
              </p>
              <div style={{
                background: 'rgba(245,166,35,.07)', border: '1px solid rgba(245,166,35,.2)',
                borderRadius: 10, padding: '14px 16px',
              }}>
                <p style={{ fontSize: 11, fontWeight: 700, color: '#BA7517', textTransform: 'uppercase', letterSpacing: '.08em', margin: '0 0 6px' }}>For Publication</p>
                <p style={{ fontSize: 13, color: '#9A9590', margin: 0, lineHeight: 1.65 }}>{result.publication_note}</p>
              </div>
            </SectionCard>

            {/* ── Same-scribe evidence detail */}
            {result.same_scribe.evidence_against.length > 0 && (
              <SectionCard title="⚖️ Scribe Evidence">
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                  <div>
                    <p style={{ fontSize: 12, color: '#1D9E75', fontWeight: 700, margin: '0 0 6px' }}>Evidence For</p>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#9A9590', lineHeight: 1.65 }}>
                      {result.same_scribe.evidence_for.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  </div>
                  <div>
                    <p style={{ fontSize: 12, color: '#E24B4A', fontWeight: 700, margin: '0 0 6px' }}>Evidence Against</p>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#9A9590', lineHeight: 1.65 }}>
                      {result.same_scribe.evidence_against.map((e, i) => <li key={i}>{e}</li>)}
                    </ul>
                  </div>
                </div>
              </SectionCard>
            )}

            {/* ── Recommended next steps */}
            <SectionCard title="🔬 Recommended Next Steps">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {result.recommended_next_steps.map((step, i) => (
                  <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                    <span style={{
                      minWidth: 26, height: 26, borderRadius: '50%',
                      background: 'rgba(245,166,35,.15)', border: '1px solid rgba(245,166,35,.3)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 11, fontWeight: 700, color: '#F5A623', flexShrink: 0,
                    }}>{i + 1}</span>
                    <p style={{ fontSize: 13, color: '#F0EDE8', margin: 0, lineHeight: 1.65 }}>{step}</p>
                  </div>
                ))}
              </div>
            </SectionCard>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
