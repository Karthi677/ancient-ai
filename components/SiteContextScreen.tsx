import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ScholarlyAnalysisResult, 
  analyzeSiteContext,
  SiteContextData,
  SiteContextAnalysis
} from '../src/lib/openRouterWrapper';

// ─── Types ────────────────────────────────────────────────────────────────────

interface SiteContextScreenProps {
  manuscriptAnalysis: ScholarlyAnalysisResult | null;
  siteData: SiteContextData;
  setSiteData: React.Dispatch<React.SetStateAction<SiteContextData>>;
  result: SiteContextAnalysis | null;
  setResult: (res: SiteContextAnalysis | null) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function pct(v: number) { return `${Math.round(v * 100)}%`; }

function confidenceColor(v: number): string {
  if (v >= 0.75) return '#1D9E75';
  if (v >= 0.50) return '#F5A623';
  return '#E24B4A';
}

function Ring({ value, size = 72 }: { value: number; size?: number }) {
  const r = (size - 10) / 2;
  const circ = 2 * Math.PI * r;
  const dash = circ * Math.min(Math.max(value, 0), 1);
  return (
    <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,.07)" strokeWidth={7} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={confidenceColor(value)} strokeWidth={7}
        strokeDasharray={`${dash} ${circ}`} strokeLinecap="round"
        style={{ transition: 'stroke-dasharray 1s cubic-bezier(.4,0,.2,1)' }}
      />
    </svg>
  );
}

function Badge({ value, label }: { value: string; label?: string }) {
  const isHigh   = value === 'high'   || value === 'intact' || value === 'low';
  const isMed    = value === 'medium' || value === 'mixed';
  const isLow    = value === 'low'    || value === 'disturbed' || value === 'high';
  const levelMap: Record<string, { bg: string; color: string; border: string }> = {
    high:      { bg: 'rgba(29,158,117,.15)',  color: '#1D9E75', border: 'rgba(29,158,117,.3)'  },
    medium:    { bg: 'rgba(245,166,35,.12)',  color: '#F5A623', border: 'rgba(245,166,35,.3)'  },
    low:       { bg: 'rgba(226,75,74,.13)',   color: '#E24B4A', border: 'rgba(226,75,74,.3)'   },
    intact:    { bg: 'rgba(29,158,117,.15)',  color: '#1D9E75', border: 'rgba(29,158,117,.3)'  },
    disturbed: { bg: 'rgba(226,75,74,.13)',   color: '#E24B4A', border: 'rgba(226,75,74,.3)'   },
    mixed:     { bg: 'rgba(245,166,35,.12)',  color: '#F5A623', border: 'rgba(245,166,35,.3)'  },
  };
  const style = levelMap[value] ?? { bg: 'rgba(90,86,80,.2)', color: '#9A9590', border: 'rgba(90,86,80,.3)' };
  return (
    <span style={{
      fontSize: 11, fontWeight: 700, letterSpacing: '.06em',
      padding: '3px 10px', borderRadius: 99, textTransform: 'uppercase',
      background: style.bg, color: style.color, border: `1px solid ${style.border}`,
    }}>
      {label ?? value}
    </span>
  );
}

function SectionCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="sc-section-card">
      <h4 className="sc-section-title">{title}</h4>
      {children}
    </div>
  );
}

function RowItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="sc-row-item">
      <span className="sc-row-label">{label}</span>
      <span className="sc-row-value">{value}</span>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export const SiteContextScreen: React.FC<SiteContextScreenProps> = ({
  manuscriptAnalysis,
  siteData,
  setSiteData,
  result,
  setResult
}) => {
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState<string | null>(null);
  const [artifactInput, setArtifactInput] = useState('');

  const set = (patch: Partial<SiteContextData>) =>
    setSiteData(prev => ({ ...prev, ...patch }));

  const addArtifact = () => {
    const v = artifactInput.trim();
    if (!v) return;
    set({ artifacts: [...(siteData.artifacts ?? []), v] });
    setArtifactInput('');
  };

  const removeArtifact = (i: number) =>
    set({ artifacts: (siteData.artifacts ?? []).filter((_, idx) => idx !== i) });

  const handleSubmit = async () => {
    if (!manuscriptAnalysis) {
      setError('No manuscript analysis found. Please run Manuscript Analysis first (Image tab).');
      return;
    }
    if (!siteData.siteName.trim()) {
      setError('Site Name is required.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const analysis = await analyzeSiteContext(manuscriptAnalysis, siteData);
      setResult(analysis);
    } catch (err: any) {
      setError(err.message ?? 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const noManuscript = !manuscriptAnalysis;

  return (
    <div style={{ maxWidth: 1100, margin: '0 auto', padding: '0 16px 80px' }}>

      {/* ── Page heading ─────────────────────────────────────── */}
      <motion.div
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        style={{ textAlign: 'center', padding: '40px 0 32px' }}
      >
        <h2 style={{
          fontFamily: 'Playfair Display, serif',
          fontSize: 'clamp(28px,5vw,46px)',
          fontWeight: 700, margin: '0 0 10px', color: '#F5A623',
        }}>
          Site Context Analysis
        </h2>
        <p style={{ fontSize: 16, color: '#9A9590', margin: 0 }}>
          Combine manuscript paleography with archaeological find-spot data for integrated dating &amp; provenance
        </p>
      </motion.div>

      {/* ── No-manuscript warning ─────────────────────────────── */}
      {noManuscript && (
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="sc-warning-banner"
        >
          <span className="sc-warning-icon">⚠️</span>
          <div>
            <strong>No manuscript analysis available.</strong>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9A9590' }}>
              Go to the <em>Manuscript Analysis</em> tab, upload a manuscript image, and run the analysis first.
              The site context analysis then cross-references its paleographic findings with your excavation data.
            </p>
          </div>
        </motion.div>
      )}

      {/* ── Form card ────────────────────────────────────────── */}
      <div className="sc-form-card">
        <div className="sc-form-header">
          <span className="sc-form-icon">🏛️</span>
          <div>
            <h3 style={{ margin: 0, fontFamily: 'Playfair Display, serif', fontSize: 20, color: '#F0EDE8' }}>
              Archaeological Find-Spot Data
            </h3>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: '#9A9590' }}>
              Add excavation context to strengthen the manuscript analysis
            </p>
          </div>
        </div>

        <div className="sc-form-grid">

          {/* Site name */}
          <div className="sc-form-group">
            <label className="sc-label">Site Name <span className="sc-required">*</span></label>
            <input
              id="sc-site-name"
              type="text"
              className="sc-input"
              placeholder="e.g. Thanjavur Temple Complex"
              value={siteData.siteName}
              onChange={e => set({ siteName: e.target.value })}
            />
          </div>

          {/* Site type */}
          <div className="sc-form-group">
            <label className="sc-label">Site Type</label>
            <select
              id="sc-site-type"
              className="sc-input sc-select"
              value={siteData.siteType}
              onChange={e => set({ siteType: e.target.value as SiteContextData['siteType'] })}
            >
              <option value="unknown">Unknown</option>
              <option value="temple">Temple</option>
              <option value="monastery">Monastery</option>
              <option value="palace">Royal Court / Palace</option>
              <option value="merchant">Merchant</option>
              <option value="domestic">Domestic</option>
            </select>
          </div>

          {/* Country */}
          <div className="sc-form-group">
            <label className="sc-label">Country / Region</label>
            <input
              id="sc-country"
              type="text"
              className="sc-input"
              placeholder="e.g. India – Tamil Nadu"
              onChange={e => set({ country: e.target.value })}
            />
          </div>

          {/* Season */}
          <div className="sc-form-group">
            <label className="sc-label">Excavation Season</label>
            <input
              id="sc-season"
              type="text"
              className="sc-input"
              placeholder="e.g. 2024 Spring"
              onChange={e => set({ excavationSeason: e.target.value })}
            />
          </div>

          {/* GPS Lat */}
          <div className="sc-form-group">
            <label className="sc-label">GPS Latitude</label>
            <input
              id="sc-lat"
              type="number"
              step="any"
              className="sc-input"
              placeholder="e.g. 10.7870"
              onChange={e => set({ gpsLat: parseFloat(e.target.value) })}
            />
          </div>

          {/* GPS Lng */}
          <div className="sc-form-group">
            <label className="sc-label">GPS Longitude</label>
            <input
              id="sc-lng"
              type="number"
              step="any"
              className="sc-input"
              placeholder="e.g. 79.1378"
              onChange={e => set({ gpsLng: parseFloat(e.target.value) })}
            />
          </div>

          {/* Strat layer */}
          <div className="sc-form-group">
            <label className="sc-label">Stratigraphic Layer</label>
            <input
              id="sc-strat"
              type="text"
              className="sc-input"
              placeholder="e.g. Layer III, depth 1.2 m"
              onChange={e => set({ stratLayer: e.target.value })}
            />
          </div>

          {/* Layer date */}
          <div className="sc-form-group">
            <label className="sc-label">Layer Date Range</label>
            <input
              id="sc-date"
              type="text"
              className="sc-input"
              placeholder="e.g. 800–1100 CE"
              onChange={e => set({ layerDate: e.target.value })}
            />
          </div>

          {/* Soil type */}
          <div className="sc-form-group">
            <label className="sc-label">Soil Type / Deposit</label>
            <input
              id="sc-soil"
              type="text"
              className="sc-input"
              placeholder="e.g. Alluvial clay, destruction debris"
              onChange={e => set({ soilType: e.target.value })}
            />
          </div>

          {/* Director */}
          <div className="sc-form-group">
            <label className="sc-label">Excavation Director</label>
            <input
              id="sc-director"
              type="text"
              className="sc-input"
              placeholder="e.g. Dr. Priya Sharma"
              onChange={e => set({ director: e.target.value })}
            />
          </div>

          {/* Other manuscripts */}
          <div className="sc-form-group">
            <label className="sc-label">Other Manuscripts Found</label>
            <input
              id="sc-other-ms"
              type="text"
              className="sc-input"
              placeholder="e.g. 3 palm-leaf fragments, same layer"
              onChange={e => set({ otherManuscripts: e.target.value })}
            />
          </div>

          {/* Associated artifacts */}
          <div className="sc-form-group sc-full-width">
            <label className="sc-label">Associated Artifacts</label>
            <div className="sc-artifact-row">
              <input
                id="sc-artifact-input"
                type="text"
                className="sc-input"
                placeholder="e.g. Bronze lamp, terracotta figurine"
                value={artifactInput}
                onChange={e => setArtifactInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && addArtifact()}
              />
              <button className="sc-btn-add" onClick={addArtifact} type="button">+ Add</button>
            </div>
            {(siteData.artifacts ?? []).length > 0 && (
              <div className="sc-artifact-tags">
                {(siteData.artifacts ?? []).map((a, i) => (
                  <span key={i} className="sc-artifact-tag">
                    {a}
                    <button
                      className="sc-artifact-remove"
                      onClick={() => removeArtifact(i)}
                      type="button"
                      aria-label={`Remove ${a}`}
                    >×</button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Nearby structures */}
          <div className="sc-form-group sc-full-width">
            <label className="sc-label">Nearby Structures</label>
            <input
              id="sc-structures"
              type="text"
              className="sc-input"
              placeholder="e.g. Main sanctum, treasury room, library chamber"
              onChange={e => set({ nearbyStructures: e.target.value })}
            />
          </div>

          {/* Field notes */}
          <div className="sc-form-group sc-full-width">
            <label className="sc-label">Field Notes</label>
            <textarea
              id="sc-field-notes"
              className="sc-input sc-textarea"
              rows={4}
              placeholder="Any additional observations from the excavation — context, deposition pattern, associated finds..."
              onChange={e => set({ fieldNotes: e.target.value })}
            />
          </div>

        </div>

        {/* Error */}
        {error && (
          <div className="sc-error-msg">
            <span>⚠</span> {error}
          </div>
        )}

        {/* Submit */}
        <div style={{ display: 'flex', justifyContent: 'center', marginTop: 28 }}>
          <button
            id="sc-analyze-btn"
            className="btn-gold"
            style={{ fontSize: 16, padding: '14px 52px', minWidth: 260 }}
            onClick={handleSubmit}
            disabled={!siteData.siteName.trim() || loading || noManuscript}
          >
            {loading ? (
              <span style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                  style={{ width: 18, height: 18, border: '2px solid rgba(0,0,0,.2)', borderTop: '2px solid #0A0A0B', borderRadius: '50%' }}
                />
                Integrating site context…
              </span>
            ) : (
              <span>🏛️ Analyze with Site Context</span>
            )}
          </button>
        </div>
      </div>

      {/* ── Results ───────────────────────────────────────────── */}
      <AnimatePresence>
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.6, type: 'spring', stiffness: 80 }}
            style={{ display: 'flex', flexDirection: 'column', gap: 20, marginTop: 28 }}
          >

            {/* ── Historical narrative hero ─────────────────── */}
            <div className="sc-narrative-card">
              <div className="sc-narrative-label">📜 Historical Narrative</div>
              <p className="sc-narrative-text">{result.historical_narrative}</p>
              {/* Overall confidence */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginTop: 20 }}>
                <Ring value={result.confidence_overall} size={64} />
                <div>
                  <p style={{ margin: 0, fontSize: 11, color: '#9A9590', textTransform: 'uppercase', letterSpacing: '.08em', fontWeight: 600 }}>
                    Overall Confidence
                  </p>
                  <p style={{ margin: 0, fontSize: 28, fontWeight: 700, fontFamily: 'Playfair Display, serif', color: confidenceColor(result.confidence_overall) }}>
                    {pct(result.confidence_overall)}
                  </p>
                </div>
              </div>
            </div>

            {/* ── Catalog entry ─────────────────────────────── */}
            <motion.div whileHover={{ y: -3 }} className="sc-catalog-card">
              <div className="sc-catalog-id">{result.catalog_entry.suggested_catalog_id}</div>
              <p className="sc-catalog-desc">{result.catalog_entry.formal_description}</p>
              <div className="sc-catalog-tags">
                <span className="sc-tag">{result.catalog_entry.period}</span>
                <span className="sc-tag">{result.catalog_entry.culture}</span>
              </div>
            </motion.div>

            {/* ── Integrated dating ─────────────────────────── */}
            <SectionCard title="⏳ Integrated Dating">
              <div className="sc-dating-row">
                <div className="sc-dating-box">
                  <p className="sc-dating-label">Paleographic</p>
                  <p className="sc-dating-value">{result.integrated_dating.paleographic_range}</p>
                </div>
                <div className="sc-dating-plus">+</div>
                <div className="sc-dating-box">
                  <p className="sc-dating-label">Stratigraphic</p>
                  <p className="sc-dating-value">{result.integrated_dating.stratigraphic_range}</p>
                </div>
                <div className="sc-dating-plus">=</div>
                <div className="sc-dating-box sc-dating-box-highlight">
                  <p className="sc-dating-label">Combined Estimate</p>
                  <p className="sc-dating-value sc-dating-gold">{result.integrated_dating.combined_estimate}</p>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 16 }}>
                <Ring value={result.integrated_dating.confidence} size={56} />
                <div>
                  <p style={{ margin: 0, fontSize: 12, color: '#9A9590' }}>Dating confidence</p>
                  <p style={{ margin: 0, fontSize: 20, fontWeight: 700, color: confidenceColor(result.integrated_dating.confidence) }}>
                    {pct(result.integrated_dating.confidence)}
                  </p>
                </div>
              </div>
              {result.integrated_dating.date_conflict && (
                <div className="sc-conflict-banner">
                  <strong>⚠ Date Conflict:</strong> {result.integrated_dating.conflict_explanation}
                </div>
              )}
            </SectionCard>

            {/* ── Two-column grid ───────────────────────────── */}
            <div className="sc-two-col">

              {/* Find-spot significance */}
              <SectionCard title="📍 Find-Spot Significance">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
                  <Badge value={result.find_spot_significance.significance_level} />
                </div>
                <p style={{ fontSize: 14, color: '#F0EDE8', lineHeight: 1.65, margin: '0 0 12px' }}>
                  {result.find_spot_significance.reasoning}
                </p>
                <RowItem label="Primary context"   value={result.find_spot_significance.primary_context} />
                <RowItem label="Secondary context" value={result.find_spot_significance.secondary_context} />
              </SectionCard>

              {/* Site type analysis */}
              <SectionCard title="🏛️ Site Type Analysis">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  <span className="sc-site-type-badge">{result.site_type_analysis.site_type_confirmed}</span>
                  {result.site_type_analysis.manuscript_fits_site
                    ? <span className="sc-fits-badge sc-fits-yes">Manuscript fits site ✓</span>
                    : <span className="sc-fits-badge sc-fits-no">Manuscript doesn't fit ✗</span>
                  }
                </div>
                <RowItem label="Function hypothesis" value={result.site_type_analysis.function_hypothesis} />
                <RowItem label="Storage hypothesis"  value={result.site_type_analysis.storage_hypothesis} />
              </SectionCard>

              {/* Provenance refinement */}
              <SectionCard title="🗺️ Provenance Refinement">
                <RowItem label="Original provenance" value={result.provenance_refinement.original_provenance} />
                <RowItem label="Refined provenance"  value={
                  <span style={{ color: '#F5A623', fontWeight: 600 }}>
                    {result.provenance_refinement.refined_provenance}
                  </span>
                } />
                <div style={{ display: 'flex', gap: 16, margin: '14px 0 10px' }}>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 4px', fontSize: 11, color: '#9A9590', textTransform: 'uppercase', letterSpacing: '.06em' }}>Local production</p>
                    <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: confidenceColor(result.provenance_refinement.local_production_probability) }}>
                      {pct(result.provenance_refinement.local_production_probability)}
                    </p>
                  </div>
                  <div style={{ flex: 1 }}>
                    <p style={{ margin: '0 0 4px', fontSize: 11, color: '#9A9590', textTransform: 'uppercase', letterSpacing: '.06em' }}>Imported</p>
                    <p style={{ margin: 0, fontSize: 22, fontWeight: 700, color: confidenceColor(result.provenance_refinement.imported_probability) }}>
                      {pct(result.provenance_refinement.imported_probability)}
                    </p>
                  </div>
                </div>
                {result.provenance_refinement.trade_route_clues.length > 0 && (
                  <div>
                    <p style={{ margin: '0 0 6px', fontSize: 11, color: '#5A5650', textTransform: 'uppercase', letterSpacing: '.06em' }}>Trade route clues</p>
                    <ul style={{ margin: 0, paddingLeft: 16, fontSize: 13, color: '#9A9590', lineHeight: 1.65 }}>
                      {result.provenance_refinement.trade_route_clues.map((c, i) => <li key={i}>{c}</li>)}
                    </ul>
                  </div>
                )}
              </SectionCard>

              {/* Stratigraphic notes */}
              <SectionCard title="📐 Stratigraphic Notes">
                <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
                  <Badge value={result.stratigraphic_notes.layer_integrity} label={`Layer: ${result.stratigraphic_notes.layer_integrity}`} />
                  <Badge value={result.stratigraphic_notes.redeposition_risk} label={`Redeposition: ${result.stratigraphic_notes.redeposition_risk}`} />
                </div>
                {result.stratigraphic_notes.redeposition_explanation && (
                  <p style={{ fontSize: 13, color: '#9A9590', lineHeight: 1.6, margin: '0 0 12px' }}>
                    {result.stratigraphic_notes.redeposition_explanation}
                  </p>
                )}
                <RowItem label="Associated manuscripts" value={result.stratigraphic_notes.associated_manuscript_count} />
                <RowItem label="Collection hypothesis"  value={result.stratigraphic_notes.collection_hypothesis} />
              </SectionCard>

            </div>

            {/* ── Artifact correlation ──────────────────────── */}
            <SectionCard title="🏺 Artifact Correlation">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                {result.artifact_correlation.artifacts_support_manuscript
                  ? <span className="sc-fits-badge sc-fits-yes">Artifacts support manuscript ✓</span>
                  : <span className="sc-fits-badge sc-fits-no">Artifacts contradict manuscript ✗</span>
                }
              </div>
              <div className="sc-two-col" style={{ gap: 16 }}>
                {result.artifact_correlation.corroborating_artifacts.length > 0 && (
                  <div>
                    <p className="sc-correlation-heading sc-green">Supporting Artifacts</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {result.artifact_correlation.corroborating_artifacts.map((a, i) => (
                        <div key={i} className="sc-artifact-row-result sc-artifact-support">
                          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#F0EDE8' }}>{a.artifact}</p>
                          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#9A9590' }}>{a.supports}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {result.artifact_correlation.contradicting_artifacts.length > 0 && (
                  <div>
                    <p className="sc-correlation-heading sc-red">Contradicting Artifacts</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {result.artifact_correlation.contradicting_artifacts.map((a, i) => (
                        <div key={i} className="sc-artifact-row-result sc-artifact-conflict">
                          <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: '#F0EDE8' }}>{a.artifact}</p>
                          <p style={{ margin: '3px 0 0', fontSize: 12, color: '#9A9590' }}>{a.contradiction}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </SectionCard>

            {/* ── Research priorities ───────────────────────── */}
            <SectionCard title="🔬 Research Priorities">
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {result.research_priorities.map((p, i) => (
                  <motion.div
                    key={i} whileHover={{ x: 4 }}
                    className={`sc-priority-item sc-priority-${p.priority}`}
                  >
                    <Badge value={p.priority} />
                    <div style={{ flex: 1 }}>
                      <p style={{ margin: 0, fontSize: 14, fontWeight: 600, color: '#F0EDE8' }}>{p.action}</p>
                      <p style={{ margin: '4px 0 0', fontSize: 12, color: '#9A9590', lineHeight: 1.6 }}>{p.rationale}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </SectionCard>

            {/* ── Site context integration summary ──────────── */}
            <div className="sc-integration-note">
              <p className="sc-integration-label">💡 What site context added</p>
              <p style={{ margin: 0, fontSize: 14, color: '#F0EDE8', lineHeight: 1.75, fontStyle: 'italic' }}>
                "{result.site_context_integration}"
              </p>
            </div>

          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
