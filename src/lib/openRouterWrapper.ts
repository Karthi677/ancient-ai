/**
 * openRouterWrapper.ts — AI function bridge
 *
 * Online mode  → forwards to services/geminiService.ts (Gemini API — free tier)
 * Offline mode → returns pre-computed data from src/lib/offlineData.ts
 *
 * Mode is determined by reading localStorage key 'connectionMode'.
 */

import {
  analyzeManuscriptNormal,
  analyzeManuscriptDeep,
  runImageGatekeeperCheck   as _runGK,
  performPreAnalysis        as _preAnalysis,
  transcribeImage           as _transcribeReal,
  extractImageIntelligence  as _extractIntelReal,
  enhanceImageQuality       as _enhance,
  superResolveImage         as _superResolve,
  generateVisualRestoration as _visualRestore,
  startChatSession          as _startChat,
  generateSuggestedQuestions as _suggestQ,
  analyzeWord               as _analyzeWord,
  getRealtimePredictions    as _predict,
  compressImage             as _compress,
  compareManuscripts        as _compareManuscripts,
  analyzePaleographicDating as _analyzePaleoDating,
  analyzeSiteContext        as _analyzeSiteContext,
  generateExportReport      as _generateExportReport,
} from '../../services/geminiService';

import {
  getGenericOfflineAnalysis,
  getGenericOfflineTranscription,
  getGenericOfflineIntelligence,
  OFFLINE_SAMPLES,
} from './offlineData';

// ── Re-export all types ────────────────────────────────────────
export type {
  AnalysisMode,
  Language,
  AnalysisResult,
  ImageGatekeeperResult,
  PreAnalysisResult,
  ScholarlyAnalysisResult,
  ImageIntelligenceResult,
  TranscriptionResult,
  WordAnalysisResult,
  SuggestedQuestion,
  Region,
  ScribeProfile,
  SiteContextData,
  SiteContextAnalysis,
  ExportReport,
  ExportSection,
  ComparativeAnalysis,
  OcrWord,
  PaleographicFeature,
  PaleographicDating,
  HistoricalEvent,
} from '../../services/geminiService';

// ── Mode helper ────────────────────────────────────────────────
function isOfflineMode(): boolean {
  try { return localStorage.getItem('connectionMode') === 'offline'; }
  catch { return false; }
}

// ── Simulate realistic AI delay in offline mode ────────────────
const offlineDelay = (ms = 800) => new Promise(r => setTimeout(r, ms));

// ── checkApiConfiguration ──────────────────────────────────────
export function checkApiConfiguration(): void {
  if (isOfflineMode()) {
    console.log('[Archeos AI] Offline mode — no API key required');
    return;
  }
  const key = (import.meta as any).env?.VITE_GEMINI_API_KEY;
  if (!key || key.trim() === '') {
    throw new Error('VITE_GEMINI_API_KEY is missing. Add it to .env.local, or switch to Offline mode.');
  }
  console.log('[Archeos AI] Gemini API configured ✓');
}

// ── analyzeManuscript ─────────────────────────────────────────
export async function analyzeManuscript(
  base64Data: string,
  mimeType?: string,
  mode: 'normal' | 'deep' = 'normal',
  onProgress?: (step: string, percent: number) => void
) {
  if (isOfflineMode()) {
    onProgress?.('Loading pre-trained offline model...', 20);
    await offlineDelay(600);
    onProgress?.('Matching manuscript pattern...', 55);
    await offlineDelay(700);
    onProgress?.('Building analysis...', 85);
    await offlineDelay(400);
    onProgress?.('Complete', 100);
    // Return the first sample's analysis as generic fallback
    return OFFLINE_SAMPLES[0]?.analysis ?? getGenericOfflineAnalysis('unknown');
  }
  if (mode === 'deep') return analyzeManuscriptDeep(base64Data, mimeType ?? 'image/jpeg', onProgress);
  return analyzeManuscriptNormal(base64Data, mimeType ?? 'image/jpeg', onProgress);
}

// ── runImageGatekeeperCheck ────────────────────────────────────
export async function runImageGatekeeperCheck(base64Data: string, mimeType?: string) {
  if (isOfflineMode()) {
    await offlineDelay(300);
    return {
      is_manuscript: true, safe_to_analyze: true, rejection_reason: null,
      document_type: 'manuscript', script_family: 'Unknown',
      estimated_script: 'pending offline analysis', language_guess: 'Unknown',
      image_quality_score: 7, legibility_percentage: 75,
      enhancement_recommended: false, enhancement_type: 'none',
      quick_date_estimate: 'unknown', issues: [],
    };
  }
  return _runGK(base64Data, mimeType ?? 'image/jpeg');
}

// ── performPreAnalysis ─────────────────────────────────────────
export async function performPreAnalysis(base64Data: string, mimeType?: string) {
  if (isOfflineMode()) {
    await offlineDelay(400);
    return {
      is_manuscript: true, language: 'Unknown', script: 'Unknown',
      script_name: 'Offline Analysis', medium: 'unknown', document_type: 'manuscript',
      estimated_century: 'unknown',
      quality: { clarity: 'acceptable', contrast: 'good', resolution: 'medium' },
      suggestion: 'Switch to Online mode for full AI analysis',
      confidence_in_script_id: 0.0,
      distinguishing_features_observed: ['Offline mode — pre-trained data active'],
      alternative_script_possibilities: [],
    };
  }
  return _preAnalysis(base64Data, mimeType ?? 'image/jpeg');
}

// ── transcribeImage ────────────────────────────────────────────
export async function transcribeImage(base64Data: string, mimeType?: string) {
  if (isOfflineMode()) {
    await offlineDelay(1200);
    return OFFLINE_SAMPLES[0]?.transcription ?? getGenericOfflineTranscription();
  }
  return _transcribeReal(base64Data, mimeType ?? 'image/jpeg');
}

// ── extractImageIntelligence ───────────────────────────────────
export async function extractImageIntelligence(base64Data: string, mimeType?: string) {
  if (isOfflineMode()) {
    await offlineDelay(1500);
    return OFFLINE_SAMPLES[0]?.intelligence ?? getGenericOfflineIntelligence();
  }
  return _extractIntelReal(base64Data, mimeType ?? 'image/jpeg');
}

// ── getRealtimePredictions ─────────────────────────────────────
export async function getRealtimePredictions(
  text: string,
  language: string = 'Sanskrit',
  style: string = 'scholarly',
  manuscriptContext?: string
): Promise<Array<{ text: string; confidence: number; style: string; note: string }>> {
  if (isOfflineMode()) {
    await offlineDelay(200);
    const offlineSuggestions: Record<string, Array<{ text: string; confidence: number; style: string; note: string }>> = {
      'agni': [
        { text: 'agnim īḷe purohitaṃ yajnasya', confidence: 0.92, style: 'liturgical', note: 'Rigveda I.1.1' },
        { text: 'agnihotram prajvalayet', confidence: 0.78, style: 'ritual', note: 'Fire offering formula' },
        { text: 'agni-deva namaste', confidence: 0.65, style: 'devotional', note: 'Common invocation' },
      ],
      'om': [
        { text: 'om namaḥ śivāya sarva', confidence: 0.95, style: 'liturgical', note: 'Pañcākṣara mantra' },
        { text: 'om śāntiḥ śāntiḥ śāntiḥ', confidence: 0.88, style: 'peace formula', note: 'Threefold peace' },
        { text: 'om tat sat brahma', confidence: 0.72, style: 'vedantic', note: 'Absolute truth formula' },
      ],
      'tri': [
        { text: 'tribhuvanaṃ sarvaṃ', confidence: 0.80, style: 'cosmological', note: 'Three worlds formula' },
        { text: 'trikāla jñānaṃ', confidence: 0.75, style: 'philosophical', note: 'Knowledge of three times' },
        { text: 'trivikrama viṣṇoḥ', confidence: 0.70, style: 'mythological', note: 'Vishnu epithet' },
      ],
    };
    const lower = text.toLowerCase().trim().split(' ').pop() ?? '';
    for (const [key, vals] of Object.entries(offlineSuggestions)) {
      if (lower.startsWith(key)) return vals;
    }
    return [];
  }
  return _predict(text, language, style, manuscriptContext);
}

// ── startChatSession ───────────────────────────────────────────
export function startChatSession(context?: string, analysis?: any) {
  if (isOfflineMode()) {
    return {
      sendMessageStream: async function* (msg: { message: string }) {
        await offlineDelay(300);
        yield { text: '**Offline Mode** — Chat requires an internet connection and Online mode.\n\nSwitch to **Online** using the pill in the navbar to use the full AI chat powered by Gemini.' };
      }
    };
  }
  return _startChat(context, analysis);
}

// ── generateSuggestedQuestions ─────────────────────────────────
export function generateSuggestedQuestions(analysis?: any): any {
  if (isOfflineMode()) {
    return [
      { category: 'Script',      question: 'What script is used in this manuscript?' },
      { category: 'Translation', question: 'What is the meaning of the first line?' },
      { category: 'Dating',      question: 'When was this manuscript written?' },
      { category: 'Provenance',  question: 'Where did this manuscript originate?' },
    ];
  }
  return _suggestQ(analysis);
}

// ── analyzeWord ────────────────────────────────────────────────
export async function analyzeWord(
  word: string, language?: string, dateRange?: string,
  region?: string, contextText?: string
) {
  if (isOfflineMode()) {
    await offlineDelay(500);
    // Basic offline dictionary for common Sanskrit/Tamil terms
    const dict: Record<string, Partial<any>> = {
      'agni':  { primary_meaning: 'Fire; the deity of fire and sacred ritual flame', part_of_speech: 'noun (masculine)', etymology: { root_language: 'Sanskrit', root_word: 'agni', root_meaning: 'fire', evolution: 'Proto-Indo-European *h₁n̥gnis' } },
      'yajña': { primary_meaning: 'Sacrifice; ritual offering to the devas', part_of_speech: 'noun (masculine)', etymology: { root_language: 'Sanskrit', root_word: '√yaj', root_meaning: 'to worship, offer', evolution: 'Vedic Sanskrit sacrificial term' } },
      'Om':    { primary_meaning: 'The sacred syllable; the primordial sound of the universe', part_of_speech: 'indeclinable', etymology: { root_language: 'Sanskrit', root_word: 'AUM', root_meaning: 'the three states of consciousness', evolution: 'Upanishadic period (~800 BCE)' } },
    };
    const entry = dict[word] ?? { primary_meaning: 'Offline mode — connect to internet for full word analysis' };
    return {
      word, transliteration: word, pronunciation_guide: 'N/A',
      part_of_speech: 'unknown', contextual_meaning: 'See primary meaning',
      etymology: { root_language: 'Unknown', root_word: '', root_meaning: '', evolution: '' },
      related_words: [], modern_equivalent: { word: '', language: 'none', meaning_shift: '' },
      usage_in_period: { frequency: 'unknown', register: 'unknown', typical_context: '' },
      script_notes: { character_components: '', common_scribal_variants: [], confusion_risk: '' },
      scholarly_debate: null, cross_references: [], research_note: 'Offline mode',
      confidence: 0.4,
      ...entry,
    };
  }
  return _analyzeWord(word, language, dateRange, region, contextText);
}

// ── Pass-throughs (work in both modes) ────────────────────────
export const enhanceImageQuality     = _enhance;
export const superResolveImage       = _superResolve;
export const generateVisualRestoration = _visualRestore;
export const compressImage           = _compress;

// ── compareManuscripts ─────────────────────────────────────────
export async function compareManuscripts(analysisA: any, analysisB: any) {
  if (isOfflineMode()) {
    await offlineDelay(1800);
    return {
      overall_similarity_score: 42,
      confidence_in_assessment: 0.55,
      same_scribe: { probability: 0.12, evidence_for: ['Offline mode — limited analysis'], evidence_against: ['Full comparison requires Online mode'] },
      same_workshop: { probability: 0.28, evidence: ['Offline mode — switch to Online for full comparison'] },
      same_document_set: { probability: 0.18, evidence: ['Offline mode'] },
      chronological_relationship: { assessment: 'Unknown — offline mode', estimated_gap_years: 0, confidence: 0.1, reasoning: 'Switch to Online mode for full Gemini AI comparison.' },
      script_comparison: { similarity_score: 40, shared_letterforms: [], divergent_letterforms: [], regional_consistency: false, period_consistency: false },
      linguistic_comparison: { same_dialect: false, register_match: 'Unknown', loanword_pattern_match: false, shared_vocabulary: [] },
      physical_comparison: { same_material: false, same_ink_type: false, similar_condition: false, notes: 'Offline mode — connect to internet for full analysis' },
      content_comparison: { related_subject_matter: false, complementary_content: false, continuation_possible: false, shared_topics: [] },
      provenance_comparison: { compatible_origins: false, likely_same_institution: false, institution_type: 'Unknown', geographic_consistency: false },
      relationship_summary: 'Offline mode: Switch to Online to run full comparative analysis powered by Gemini AI.',
      publication_note: 'Offline analysis unavailable. Re-run in Online mode.',
      recommended_next_steps: ['Switch to Online mode', 'Upload both manuscripts again', 'Click Compare Manuscripts'],
    };
  }
  return _compareManuscripts(analysisA, analysisB);
}

// ── analyzePaleographicDating ──────────────────────────────────
export async function analyzePaleographicDating(
  features: any[], scriptType: string, region?: string,
  material?: string, notes?: string
) {
  if (isOfflineMode()) {
    await offlineDelay(1500);
    return {
      date_range: { earliest_year: 800, latest_year: 1400, best_estimate_year: 1100, confidence: 0.30, period_name: 'Medieval Period (offline estimate)' },
      publication_date_statement: `Offline estimate for ${scriptType} script: c. 1100 CE (Medieval Period). Switch to Online mode for peer-publication-grade analysis.`,
      feature_analysis: features.map(f => ({
        feature: f.description ?? f, dating_implication: 'Offline mode — see full analysis in Online mode',
        earliest_attested: 700, latest_attested: 1500, weight: 'moderate', regional_variation: 'no',
      })),
      early_markers: [], late_markers: [], conflicting_evidence: [],
      comparable_manuscripts: [],
      material_dating: { material_consistent_with_date: true, material_notes: 'Offline mode', preservation_implications: 'Switch to Online mode for full material analysis' },
      dating_methodology: {
        primary_method: 'offline-estimate', secondary_methods: [],
        reliability_assessment: 'Low — this is an offline placeholder. Switch to Online mode for Gemini AI analysis.',
        limitations: 'Offline mode cannot perform real paleographic analysis.',
      },
      recommended_tests: [{ test: 'Online Mode Analysis', priority: 'high', expected_precision: '±50 years', estimated_cost: 'Free', institution: 'Switch to Online mode' }],
      scholarly_consensus: 'Offline mode — no scholarly consensus available without internet connection.',
    };
  }
  return _analyzePaleoDating(features, scriptType, region, material, notes);
}

// ── analyzeSiteContext ─────────────────────────────────────────
export async function analyzeSiteContext(manuscriptAnalysis: any, siteData: any) {
  if (isOfflineMode()) {
    await offlineDelay(1200);
    return {
      historical_narrative: 'Offline mode — site context analysis requires an internet connection. Switch to Online mode to get a full integrated paleographic + archaeological analysis powered by Gemini AI.',
      confidence_overall: 0.1,
      catalog_entry: { suggested_catalog_id: 'OFFLINE-001', formal_description: 'Offline placeholder', period: 'Unknown', culture: 'Unknown' },
      integrated_dating: { paleographic_range: 'Unknown', stratigraphic_range: siteData.layerDate || 'Unknown', combined_estimate: 'Connect to internet', confidence: 0.1, date_conflict: false, conflict_explanation: '' },
      find_spot_significance: { significance_level: 'low', reasoning: 'Offline mode — connect to internet for analysis', primary_context: 'Unknown', secondary_context: 'Unknown' },
      site_type_analysis: { site_type_confirmed: siteData.siteType || 'Unknown', manuscript_fits_site: false, function_hypothesis: 'Unknown', storage_hypothesis: 'Unknown' },
      provenance_refinement: { original_provenance: 'Unknown', refined_provenance: 'Offline — no refinement possible', local_production_probability: 0.5, imported_probability: 0.5, trade_route_clues: [] },
      stratigraphic_notes: { layer_integrity: 'unknown', redeposition_risk: 'unknown', redeposition_explanation: '', associated_manuscript_count: 0, collection_hypothesis: 'Unknown' },
      artifact_correlation: { artifacts_support_manuscript: false, corroborating_artifacts: [], contradicting_artifacts: [] },
      research_priorities: [{ action: 'Switch to Online mode', rationale: 'Full site context analysis requires internet connection', priority: 'high' }],
      site_context_integration: 'Offline mode — switch to Online for integrated paleographic + site context analysis.',
    };
  }
  return _analyzeSiteContext(manuscriptAnalysis, siteData);
}

// ── generateExportReport ───────────────────────────────────────
export async function generateExportReport(
  analysis: any, siteContext: any, researcher?: string,
  institution?: string, catalogId?: string
) {
  if (isOfflineMode()) {
    await offlineDelay(1000);
    const id = catalogId || 'OFFLINE-REPORT';
    return {
      report_metadata: {
        title: analysis?.script_analysis?.language
          ? `${analysis.script_analysis.language} Manuscript — Offline Report`
          : 'Manuscript — Offline Report',
        subtitle: 'Generated in Offline Mode — Limited Analysis',
        catalog_id: id,
        report_date: new Date().toLocaleDateString('en-GB', { year: 'numeric', month: 'long', day: 'numeric' }),
        researcher: researcher || 'Unknown Researcher',
        institution: institution || 'Unknown Institution',
        report_type: 'Offline Field Report',
        classification: 'Draft — Offline Mode',
      },
      abstract: 'This report was generated in Offline Mode using pre-loaded sample data. Switch to Online Mode and re-generate for a full scholarly report powered by Gemini AI.',
      sections: {
        transcription: {
          heading: '1. Transcription',
          content: analysis?.transcription?.text || 'No transcription available in offline mode.',
          technical_details: 'Offline mode — generated from pre-loaded data.',
          uncertain_passages: analysis?.transcription?.alternative_readings || [],
        },
        translation: {
          heading: '2. Translation',
          content: analysis?.translation?.english || 'No translation available in offline mode.',
          technical_details: '',
          uncertain_passages: [],
        },
        dating: {
          heading: '3. Paleographic Dating',
          content: analysis?.dating?.period_name
            ? `Estimated period: ${analysis.dating.period_name} (${analysis.dating.earliest_year}–${analysis.dating.latest_year} CE). Best estimate: ${analysis.dating.best_estimate} CE.`
            : 'No dating information available.',
          technical_details: analysis?.dating?.dating_methodology || '',
          uncertain_passages: [],
        },
        conservation: {
          heading: '4. Conservation Recommendations',
          content: analysis?.conservation_notes?.join(' ') || 'No conservation data in offline mode.',
          technical_details: '',
          immediate_actions: analysis?.conservation_notes || [],
          uncertain_passages: [],
        },
      },
      conclusions: 'Offline report. Connect to internet and switch to Online mode to generate a full Gemini AI-powered publication report.',
      keywords: ['ancient manuscript', analysis?.script_analysis?.script_name || 'unknown script', 'offline analysis'],
    };
  }
  return _generateExportReport(analysis, siteContext, researcher, institution, catalogId);
}

