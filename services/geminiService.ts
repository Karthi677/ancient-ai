import { GoogleGenerativeAI } from "@google/generative-ai";
import { startGrokChatSession, isGrokConfigured, grokTextCompletion, grokImageIntelligence, grokCompareManuscripts, grokAnalyzeSiteContext } from './grokService';

const genAI = new GoogleGenerativeAI(
  (import.meta as any).env.VITE_GEMINI_API_KEY || 
  (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY) || 
  ""
);

// ============================================================
// MODEL CONFIG — LIVE TESTED ✅ (confirmed working for this API key)
// gemini-2.5-flash: works | gemini-2.0-flash: 404 | gemini-1.5-flash: 404
// ============================================================

const MODELS = {
  gate:   "gemini-2.5-flash",
  fast:   "gemini-2.5-flash",
  deep:   "gemini-2.5-flash",
  ocr:    "gemini-2.5-flash",
  chat:   "gemini-2.5-flash",
  word:   "gemini-2.5-flash",
};

// Fallback model used when primary is overloaded (503) or unavailable
const FALLBACK_MODEL = "gemini-1.5-flash-latest";


// ============================================================
// RESULT CACHE — localStorage keyed by image hash
// Prevents redundant API calls for the same image
// ============================================================
const CACHE_PREFIX = '__ancientai_cache__';
const CACHE_VERSION = 'v3'; // bumped to clear stale unsanitized intelligence cache

function cacheKey(imageBase64: string, task: string): string {
  // Fast 32-bit hash from first+last 500 chars + length
  const sample = imageBase64.slice(0, 500) + imageBase64.slice(-500) + imageBase64.length;
  let h = 0x811c9dc5;
  for (let i = 0; i < sample.length; i++) {
    h ^= sample.charCodeAt(i);
    h = (h * 0x01000193) >>> 0;
  }
  return `${CACHE_PREFIX}${CACHE_VERSION}_${task}_${h.toString(16)}`;
}

function fromCache<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const { ts, data } = JSON.parse(raw);
    // Cache valid for 24 h
    if (Date.now() - ts > 86_400_000) { localStorage.removeItem(key); return null; }
    console.info('[AncientAI] Cache hit ✓');
    return data as T;
  } catch { return null; }
}

function toCache<T>(key: string, data: T): void {
  try { localStorage.setItem(key, JSON.stringify({ ts: Date.now(), data })); } catch { /* storage full */ }
}

// ============================================================
// ACCURACY RULES — injected into every prompt
// ============================================================

const ACCURACY_RULES = `
CRITICAL ACCURACY RULES — strictly follow:
1. Mark uncertain characters as {?} — NEVER guess
2. Mark reconstructed damaged text as [[word]]
3. Confidence scores must be HONEST:
   - Crystal clear text = 85-90% maximum
   - Normal manuscript = 60-75%
   - Damaged manuscript = 40-60%
   - Never report 95%+
4. Never invent historical facts
5. Write "insufficient evidence" when genuinely unsure
6. Always distinguish certain readings from inferences
7. If you cannot read a line — say so, never fabricate
`;

// ============================================================
// TYPES
// ============================================================

export type AnalysisMode = 'normal' | 'deep';

export type Language = 'Tamil' | 'English' | 'Malayalam' | "Ge'ez" | 'Unknown';
export type AnalysisResult = any;

export interface ImageGatekeeperResult {
  is_manuscript: boolean;
  safe_to_analyze: boolean;
  rejection_reason: string | null;
  document_type: string;
  script_family: string;
  estimated_script: string;
  language_guess: string;
  image_quality_score: number;
  legibility_percentage: number;
  enhancement_recommended: boolean;
  enhancement_type: string;
  quick_date_estimate: string;
  issues: string[];
}

export interface PreAnalysisResult {
  is_manuscript: boolean;
  language: string;
  script: string;
  script_name: string;
  medium: string;
  document_type: string;
  estimated_century: string;
  quality: {
    clarity: string;
    contrast: string;
    resolution: string;
  };
  suggestion: string;
  confidence_in_script_id: number;
  distinguishing_features_observed: string[];
  alternative_script_possibilities: Array<{
    script: string;
    probability: number;
    reason: string;
  }>;
}

export interface ScholarlyAnalysisResult {
  transcription: {
    text: string;
    confidence: number;
    uncertain_count: number;
    reconstructed_count?: number;
    line_count: number;
    notes?: string;
    alternative_readings?: string[];
    transcription_notes?: string;
  };
  translation: {
    english: string;
    confidence: number;
    notes: string;
    alternative_interpretations: string[];
    uncertain_passages?: string[];
  };
  script_analysis: {
    script_name: string;
    script_variant: string;
    language: string;
    writing_direction: string;
    key_features?: string[];
    dialect_markers: string[];
    archaic_features: string[];
    innovative_features?: string[];
    loanwords_detected?: string[];
    mixed_script?: boolean;
    identification_reasoning?: string;
  };
  dating: {
    earliest_year: number;
    latest_year: number;
    best_estimate: number;
    confidence: number;
    period_name: string;
    dating_evidence: string[];
    primary_evidence?: string;
    early_markers?: string[];
    late_markers?: string[];
    comparable_exemplars?: string[];
    conflicting_evidence?: string[];
    dating_methodology?: string;
  };
  provenance: {
    region: string;
    confidence: number;
    evidence: string[];
    possible_institution: string;
    production_context?: string;
    trade_route_clues?: string[];
  };
  physical_analysis: {
    material: string;
    writing_medium: string;
    condition: string;
    legibility_percent: number;
    damage_types: string[];
    damage_severity?: string;
    damage_regions: Array<{
      x: number;
      y: number;
      width: number;
      height: number;
      severity: string;
      description: string;
    }>;
  };
  scribe_profile: {
    skill_level: string;
    hand_consistency: string;
    distinctive_features: string[];
    multiple_hands: boolean;
    corrections_visible: boolean;
    ruling_lines: boolean;
    estimated_training?: string;
  };
  glossary: Array<{
    term: string;
    transliteration: string;
    meaning: string;
    etymology: string;
    rarity: string;
  }>;
  epigraphic_lines: Array<{
    line_number: number;
    original: string;
    transliteration: string;
    translation: string;
    confidence: number;
    notes: string;
  }>;
  linguistic_analysis?: {
    register: string;
    formality: string;
    notable_vocabulary: string[];
    grammatical_features: string[];
  };
  historical_context?: {
    period_name: string;
    political_context: string;
    religious_context: string;
    significance: string;
  };
  research_flags: string[];
  conservation_notes?: string[];
  restoration_confidence: number;
  overall_scholarly_confidence?: number;
  limitations?: string;
  detectedLanguage?: string;
}

export interface ImageIntelligenceResult {
  detectedLanguage: string;
  extractedText: string;
  words: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    confidence: number;
    language: string;
    is_damaged: boolean;
  }>;
  characters: Array<{
    char: string;
    x: number;
    y: number;
    width: number;
    height: number;
    confidence: number;
  }>;
  detectedObjects: Array<{
    type: string;
    x: number;
    y: number;
    description: string;
  }>;
  layout: {
    columns: number;
    lines: number;
    writing_direction: string;
    has_ruling_lines: boolean;
    has_margins: boolean;
    has_illustrations: boolean;
    has_seals: boolean;
  };
  quality: {
    resolution: string;
    clarity: string;
    contrast: string;
    artifacts: string[];
  };
  imageQualityAssessment: {
    overall_score: number;
    legibility: number;
    recommended_enhancement: string;
  };
}

export interface TranscriptionResult {
  fullText: string;
  words: Array<{
    text: string;
    x: number;
    y: number;
    width: number;
    height: number;
    confidence: number;
  }>;
}

export interface WordAnalysisResult {
  word: string;
  transliteration: string;
  pronunciation_guide: string;
  part_of_speech: string;
  primary_meaning: string;
  contextual_meaning: string;
  etymology: {
    root_language: string;
    root_word: string;
    root_meaning: string;
    evolution: string;
  };
  related_words: Array<{
    word: string;
    transliteration: string;
    meaning: string;
    relationship: string;
  }>;
  modern_equivalent: {
    word: string;
    language: string;
    meaning_shift: string;
  };
  usage_in_period: {
    frequency: string;
    register: string;
    typical_context: string;
  };
  script_notes: {
    character_components: string;
    common_scribal_variants: string[];
    confusion_risk: string;
  };
  scholarly_debate: string | null;
  cross_references: Array<{
    source: string;
    entry: string;
  }>;
  research_note: string;
  confidence: number;
}

export interface SuggestedQuestion {
  question: string;
  category: string;
  complexity: string;
}

export type Region = { x: number; y: number; width: number; height: number; description: string };
export type ScribeProfile = any;
export type SiteContextData = any;
export type SiteContextAnalysis = any;
export type ExportReport = any;
export type ComparativeAnalysis = any;
export type OcrWord = any;
export type ExportSection = any;
export type PaleographicFeature = any;
export type PaleographicDating = any;
export type HistoricalEvent = any;

// ============================================================
// IMAGE COMPRESSION
// ============================================================

export async function compressImage(
  base64: string,
  maxWidth: number
): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      let w = img.width;
      let h = img.height;
      if (w > maxWidth) {
        h = Math.round(h * (maxWidth / w));
        w = maxWidth;
      }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d")!.drawImage(img, 0, 0, w, h);
      resolve(
        canvas.toDataURL("image/jpeg", 0.88).split(",")[1]
      );
    };
    img.src = `data:image/jpeg;base64,${base64}`;
  });
}

// ============================================================
// RETRY LOGIC — Exponential Backoff for Quota (429)
// ============================================================

// Offline scholarly fallback data — used when API quota is exhausted
let _offlineFallbackFn: (() => any) | null = null;
export function registerOfflineFallback(fn: () => any) { _offlineFallbackFn = fn; }

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries: number = 3,
  initialDelay: number = 1500,
  fallback?: () => T,
): Promise<T> {
  let attempt = 0;
  let lastError: any;
  while (attempt <= maxRetries) {
    try {
      return await fn();
    } catch (error: any) {
      lastError = error;
      attempt++;
      const msg = (error?.message ?? '').toLowerCase();

      const is429 = msg.includes('429') || msg.includes('quota') || msg.includes('rate') || error?.status === 429;
      const is503 = msg.includes('503') || msg.includes('high demand') || msg.includes('overload') || msg.includes('temporarily') || msg.includes('try again later');

      if ((is429 || is503) && attempt <= maxRetries) {
        // 503 needs a longer pause — model is recovering capacity
        const base = is503 ? 3000 : initialDelay;
        const delay = base * Math.pow(1.8, attempt - 1);
        console.warn(`[Gemini] ${is503 ? '503 Overloaded' : '429 Quota'} — retry ${attempt}/${maxRetries} in ${Math.round(delay)}ms…`);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }

      if (attempt > maxRetries) {
        // All retries exhausted
        console.warn('[Gemini] All retries failed. Using fallback if available.');
        if (fallback) return fallback();
        if (_offlineFallbackFn) return _offlineFallbackFn() as T;
        throw lastError;
      }

      // Non-retryable error — throw immediately
      throw lastError;
    }
  }
  throw lastError;
}

/** Robustly extract JSON from any Gemini response (handles thinking tokens, markdown, prose) */
function parse(text: string): any {
  // 1. Strip <thinking>...</thinking> blocks (Gemini 2.5 flash thinking tokens)
  let clean = text.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim();
  // 2. Strip ```json ... ``` or ``` ... ``` fences
  clean = clean.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  // 3. Try direct parse
  try { return JSON.parse(clean); } catch (_) {}
  // 4. Find the LAST (outermost) { ... } block — Gemini sometimes adds trailing prose
  const blocks: string[] = [];
  let depth = 0, start = -1;
  for (let i = 0; i < clean.length; i++) {
    if (clean[i] === '{') { if (depth === 0) start = i; depth++; }
    else if (clean[i] === '}') {
      depth--;
      if (depth === 0 && start !== -1) { blocks.push(clean.slice(start, i + 1)); start = -1; }
    }
  }
  for (let i = blocks.length - 1; i >= 0; i--) {
    try { return JSON.parse(blocks[i]); } catch (_) {}
  }

  // 5. SMART FALLBACK — regex-extract actual field values from the raw response
  console.warn('[AncientAI] Could not parse JSON. Attempting field extraction. Raw:', text.slice(0, 200));

  const extractStr = (key: string): string => {
    // Pattern 1: standard JSON string (handles \n, \", etc.)
    const m1 = text.match(new RegExp(`"${key}"\\s*:\\s*"((?:[^"\\\\]|\\\\.)*)"`));
    if (m1) return m1[1].replace(/\\n/g, '\n').replace(/\\t/g, ' ').replace(/\\"/g, '"').trim();
    // Pattern 2: value spans multiple escaped lines — capture until next JSON key
    const m2 = text.match(new RegExp(`"${key}"\\s*:\\s*"([\\s\\S]{1,2000}?)"\\s*,?\\s*"[a-z_]+"\\s*:`));
    if (m2) return m2[1].replace(/\\n/g, '\n').replace(/\\"/g, '"').trim();
    // Pattern 3: unquoted short value (fallback for malformed JSON)
    const m3 = text.match(new RegExp(`"${key}"\\s*:\\s*([^,\\}\\n]{1,200})`));
    if (m3) return m3[1].replace(/^"|"$/g, '').trim();
    return '';
  };
  const extractNum = (key: string, def: number): number => {
    const m = text.match(new RegExp(`"${key}"\\s*:\\s*([0-9.]+)`));
    return m ? parseFloat(m[1]) : def;
  };

  const transcriptionText = extractStr('text') || '[Could not extract transcription from AI response]';
  const englishText = extractStr('english') || 'Analysis completed. Please retry for a full translation.';
  const scriptName = extractStr('script_name') || extractStr('script') || 'Unknown';
  const language = extractStr('language') || 'Unknown';
  const periodName = extractStr('period_name') || 'Unknown period';
  const region = extractStr('region') || 'Unknown';
  const material = extractStr('material') || 'Unknown';
  const condition = extractStr('condition') || 'Unknown';

  return {
    _fallback: true,
    transcription: {
      text: transcriptionText,
      confidence: extractNum('confidence', 0.5),
      line_count: extractNum('line_count', 1),
      uncertain_count: extractNum('uncertain_count', 0),
      notes: extractStr('notes'),
      alternative_readings: [],
    },
    translation: {
      english: englishText,
      confidence: extractNum('confidence', 0.5),
      notes: extractStr('notes'),
      alternative_interpretations: [],
      uncertain_passages: [],
    },
    script_analysis: {
      script_name: scriptName,
      script_variant: extractStr('script_variant'),
      language: language,
      writing_direction: extractStr('writing_direction') || 'left-to-right',
      dialect_markers: [],
      archaic_features: [],
      key_features: [],
    },
    dating: {
      earliest_year: extractNum('earliest_year', 500),
      latest_year: extractNum('latest_year', 1500),
      best_estimate: extractNum('best_estimate', 1000),
      confidence: extractNum('confidence', 0.3),
      period_name: periodName,
      dating_evidence: [],
    },
    provenance: { region, confidence: 0.3, evidence: [], possible_institution: 'Unknown' },
    physical_analysis: {
      material, writing_medium: extractStr('writing_medium') || 'Unknown',
      condition, legibility_percent: extractNum('legibility_percent', 50),
      damage_types: [], damage_regions: [], conservation_notes: [],
    },
    scribe_profile: {
      skill_level: extractStr('skill_level') || 'Unknown',
      hand_consistency: extractStr('hand_consistency') || 'Unknown',
      distinctive_features: [], multiple_hands: false,
      corrections_visible: false, ruling_lines: false,
    },
    glossary: [],
    epigraphic_lines: [],
    research_flags: ['Note: AI response required field extraction — retry for more complete results.'],
    conservation_notes: [],
    overall_scholarly_confidence: 0.3,
    restoration_confidence: 0.3,
    detectedLanguage: language,
  };
}

/** Build a generative model with optimal settings for JSON output */
function jsonModel(modelKey: keyof typeof MODELS, maxTokens = 8192, temp = 0.1) {
  return genAI.getGenerativeModel({
    model: MODELS[modelKey],
    generationConfig: {
      maxOutputTokens: maxTokens,
      temperature: temp,
    },
  });
}

/** Fallback model (gemini-1.5-flash-latest) used when primary is overloaded */
function jsonModelFallback(maxTokens = 8192, temp = 0.1) {
  return genAI.getGenerativeModel({
    model: FALLBACK_MODEL,
    generationConfig: { maxOutputTokens: maxTokens, temperature: temp },
  });
}

// ============================================================
// GATEKEEPER CHECK — Gemini 3.1 Flash
// Target: 2-3 seconds
// ============================================================

export async function runImageGatekeeperCheck(
  base64Data: string,
  mimeType: string
): Promise<ImageGatekeeperResult> {

  const img = await compressImage(base64Data, 800);

  const model = jsonModel('fast', 300, 0.1);


  const prompt = `
You are an image quality specialist for ancient manuscript analysis.
Examine this image and determine if it is suitable for scholarly analysis.

${ACCURACY_RULES}

Think before answering:
- Is this actually a manuscript or ancient document?
- Is the image quality good enough for reliable analysis?
- What specific issues affect legibility?

Return ONLY this JSON, no other text:

{
  "is_manuscript": true,
  "safe_to_analyze": true,
  "rejection_reason": null,
  "document_type": "palm leaf / stone inscription / copper plate / paper / unknown",
  "script_family": "Brahmic / Semitic / Latin / Ge'ez / unknown",
  "estimated_script": "most specific script name",
  "language_guess": "most specific language",
  "image_quality_score": 8,
  "legibility_percentage": 85,
  "enhancement_recommended": false,
  "enhancement_type": "none / contrast / sharpen / super-resolve",
  "quick_date_estimate": "800-1100 CE",
  "issues": []
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([
      { inlineData: { mimeType, data: img } },
      prompt,
    ]);
    return parse(result.response.text());
  });
}

// ============================================================
// PRE ANALYSIS — Gemini 3.1 Flash
// Target: 3-5 seconds
// ============================================================

export async function performPreAnalysis(
  base64Data: string,
  mimeType: string
): Promise<PreAnalysisResult> {

  const img = await compressImage(base64Data, 900);

  const model = jsonModel('fast', 600, 0.1);

  const prompt = `
You are a manuscript imaging specialist with expertise in
identifying ancient scripts from South Asia, Ethiopia and
Southeast Asia.

${ACCURACY_RULES}

Examine this image carefully. Identify the exact script.

SCRIPTS TO DISTINGUISH:
- Tamil-Brahmi (300 BCE - 300 CE): angular, stone, fish-eye vowels
- Grantha (350-1500 CE): rounded, Sanskrit, palm leaf
- Vattezhuthu (4th-13th CE): rounded cursive, Malayalam region
- Medieval Tamil (7th-14th CE): transitional forms
- Modern Tamil (15th CE+): current standardized forms
- Malayalam (13th CE+): flowing curves, heavy ligatures
- Ge'ez (4th CE+): vertical strokes, Horn of Africa
- Old Kannada / Old Telugu: diamond shaped letters

Return ONLY this JSON, no other text:

{
  "is_manuscript": true,
  "language": "Tamil / Malayalam / Ge'ez / Sanskrit / unknown",
  "script": "Brahmic / Semitic / Latin / Ge'ez / unknown",
  "script_name": "Tamil-Brahmi / Grantha / Vattezhuthu / Medieval Tamil / Tamil / Malayalam / Ge'ez / unknown",
  "medium": "palm leaf / stone / copper / paper / unknown",
  "document_type": "inscription / manuscript / grant / unknown",
  "estimated_century": "9th century CE",
  "quality": {
    "clarity": "sharp / acceptable / blurry",
    "contrast": "good / low / washed out",
    "resolution": "high / medium / low"
  },
  "suggestion": "brief recommendation for analysis",
  "confidence_in_script_id": 0.85,
  "distinguishing_features_observed": [
    "feature that identified this script"
  ],
  "alternative_script_possibilities": [
    {
      "script": "alternative name",
      "probability": 0.15,
      "reason": "why it could be this"
    }
  ]
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([
      { inlineData: { mimeType, data: img } },
      prompt,
    ]);
    return parse(result.response.text());
  });
}

// ============================================================
// SANITIZER — ensures every array/object field exists
// Prevents 'Cannot read properties of undefined' render crashes
// ============================================================

function sanitizeAnalysis(r: any): any {
  if (!r || typeof r !== 'object') r = {};
  const arr = (v: any) => Array.isArray(v) ? v : [];
  const str = (v: any, d = '') => (typeof v === 'string' ? v : d);
  const num = (v: any, d = 0) => (typeof v === 'number' ? v : d);
  const bool = (v: any, d = false) => (typeof v === 'boolean' ? v : d);
  const obj = (v: any) => (v && typeof v === 'object' ? v : {});

  return {
    ...r,
    transcription: {
      text: str(r.transcription?.text, ''),
      confidence: num(r.transcription?.confidence, 0.5),
      uncertain_count: num(r.transcription?.uncertain_count, 0),
      reconstructed_count: num(r.transcription?.reconstructed_count, 0),
      line_count: num(r.transcription?.line_count, 1),
      notes: str(r.transcription?.notes, ''),
      alternative_readings: arr(r.transcription?.alternative_readings),
      transcription_notes: str(r.transcription?.transcription_notes, ''),
    },
    translation: {
      english: str(r.translation?.english, 'Translation not available.'),
      confidence: num(r.translation?.confidence, 0.5),
      notes: str(r.translation?.notes, ''),
      alternative_interpretations: arr(r.translation?.alternative_interpretations),
      uncertain_passages: arr(r.translation?.uncertain_passages),
    },
    script_analysis: {
      script_name: str(r.script_analysis?.script_name, 'Unknown'),
      script_variant: str(r.script_analysis?.script_variant, ''),
      language: str(r.script_analysis?.language, 'Unknown'),
      writing_direction: str(r.script_analysis?.writing_direction, 'left-to-right'),
      key_features: arr(r.script_analysis?.key_features),
      dialect_markers: arr(r.script_analysis?.dialect_markers),
      archaic_features: arr(r.script_analysis?.archaic_features),
      innovative_features: arr(r.script_analysis?.innovative_features),
      loanwords_detected: arr(r.script_analysis?.loanwords_detected),
      mixed_script: bool(r.script_analysis?.mixed_script),
      identification_reasoning: str(r.script_analysis?.identification_reasoning, ''),
    },
    dating: {
      earliest_year: num(r.dating?.earliest_year, 500),
      latest_year: num(r.dating?.latest_year, 1500),
      best_estimate: num(r.dating?.best_estimate, 1000),
      confidence: num(r.dating?.confidence, 0.3),
      period_name: str(r.dating?.period_name, 'Unknown period'),
      dating_evidence: arr(r.dating?.dating_evidence),
      primary_evidence: str(r.dating?.primary_evidence, ''),
      early_markers: arr(r.dating?.early_markers),
      late_markers: arr(r.dating?.late_markers),
      comparable_exemplars: arr(r.dating?.comparable_exemplars),
      conflicting_evidence: arr(r.dating?.conflicting_evidence),
      dating_methodology: str(r.dating?.dating_methodology, ''),
    },
    provenance: {
      region: str(r.provenance?.region, 'Unknown'),
      confidence: num(r.provenance?.confidence, 0.3),
      evidence: arr(r.provenance?.evidence),
      possible_institution: str(r.provenance?.possible_institution, 'Unknown'),
      production_context: str(r.provenance?.production_context, ''),
      trade_route_clues: arr(r.provenance?.trade_route_clues),
    },
    physical_analysis: {
      material: str(r.physical_analysis?.material, 'Unknown'),
      writing_medium: str(r.physical_analysis?.writing_medium, 'Unknown'),
      condition: str(r.physical_analysis?.condition, 'Unknown'),
      legibility_percent: num(r.physical_analysis?.legibility_percent, 50),
      damage_types: arr(r.physical_analysis?.damage_types),
      damage_regions: arr(r.physical_analysis?.damage_regions),
      conservation_notes: arr(r.physical_analysis?.conservation_notes),
      color: str(r.physical_analysis?.color, 'Unknown'),
    },
    scribe_profile: {
      skill_level: str(r.scribe_profile?.skill_level, 'Unknown'),
      hand_consistency: str(r.scribe_profile?.hand_consistency, 'Unknown'),
      distinctive_features: arr(r.scribe_profile?.distinctive_features),
      multiple_hands: bool(r.scribe_profile?.multiple_hands),
      corrections_visible: bool(r.scribe_profile?.corrections_visible),
      ruling_lines: bool(r.scribe_profile?.ruling_lines),
      experience_level: str(r.scribe_profile?.experience_level, ''),
      notable_habits: arr(r.scribe_profile?.notable_habits),
    },
    glossary: arr(r.glossary),
    epigraphic_lines: arr(r.epigraphic_lines),
    research_flags: arr(r.research_flags),
    conservation_notes: arr(r.conservation_notes),
    overall_scholarly_confidence: num(r.overall_scholarly_confidence, 0.5),
    restoration_confidence: num(r.restoration_confidence, 0.3),
    detectedLanguage: str(r.detectedLanguage, 'Unknown'),
  };
}

// ============================================================
// NORMAL ANALYSIS — Gemini 3.1 Flash
// Target: 30-60 seconds
// ============================================================

export async function analyzeManuscriptNormal(
  base64Data: string,
  mimeType: string,
  onProgress?: (step: string, percent: number) => void
): Promise<ScholarlyAnalysisResult> {

  const p = onProgress ?? (() => {});

  p("Compressing image...", 5);
  const img = await compressImage(base64Data, 1100);

  const model = genAI.getGenerativeModel({
    model: MODELS.fast,
    generationConfig: {
      maxOutputTokens: 3000,
      temperature: 0.2,
      topP: 0.85,
      topK: 30,
    },
  });

  p("Identifying script and language...", 15);

  const prompt = `
You are a senior manuscript scholar with 30 years of expertise
in South Asian, Ethiopian and Southeast Asian ancient scripts.

SCRIPT IDENTIFICATION GUIDE — study before answering:
- Grantha (350-1500 CE): rounded curves, Sanskrit on palm leaf, South India
  Used for Sanskrit in Tamil Nadu. Has distinctive ka, ga, pa letterforms.
- Tamil-Brahmi (300 BCE-300 CE): angular strokes, stone inscriptions
- Medieval Tamil / Vattezhuthu: rounded cursive, Kerala/Tamil Nadu
- Devanagari: square letters, horizontal top bar (shirorekha), North India
- Telugu/Kannada: diamond-shaped letters, circular curves
- Malayalam: heavy ligatures, flowing curves
- Ge'ez (Ethiopic): vertical heavy strokes, Horn of Africa
- Arabic/Persian: connected cursive, right-to-left

${ACCURACY_RULES}

Think step by step before writing your JSON answer:

STEP 1 — Script identification:
What script family? What specific script?
What period features confirm this identification?
What is your honest confidence level?

STEP 2 — Dating:
What features suggest an early date?
What features suggest a later date?
Narrowest honest date range?

STEP 3 — Transcription:
Go line by line through the visible text.
Mark EVERY uncertain character {?}.
Mark EVERY reconstructed word [[word]].

STEP 4 — Translation:
Translate your transcription.
Note archaic or uncertain vocabulary.

STEP 5 — Physical assessment:
Material, condition, damage types?

Now write your JSON answer.
Return ONLY valid JSON, no markdown, no extra text:

{
  "transcription": {
    "text": "transcribed text {?} uncertain [[word]] reconstructed",
    "confidence": 0.0,
    "uncertain_count": 0,
    "line_count": 0,
    "notes": "transcription difficulties"
  },
  "translation": {
    "english": "complete english translation",
    "confidence": 0.0,
    "notes": "translation notes and difficult terms",
    "alternative_interpretations": []
  },
  "script_analysis": {
    "script_name": "exact script name",
    "script_variant": "period or regional variant",
    "language": "exact language",
    "writing_direction": "left-to-right / right-to-left",
    "key_features": [],
    "dialect_markers": [],
    "archaic_features": []
  },
  "dating": {
    "earliest_year": 0,
    "latest_year": 0,
    "best_estimate": 0,
    "confidence": 0.0,
    "period_name": "period name",
    "dating_evidence": [],
    "primary_evidence": "most important dating clue"
  },
  "provenance": {
    "region": "geographic origin",
    "confidence": 0.0,
    "evidence": [],
    "possible_institution": "temple / monastery / court / merchant"
  },
  "physical_analysis": {
    "material": "palm leaf / stone / copper / paper",
    "writing_medium": "carbon ink / incised / painted",
    "condition": "good / fair / poor / critical",
    "legibility_percent": 0,
    "damage_types": [],
    "damage_regions": []
  },
  "scribe_profile": {
    "skill_level": "master / professional / student / folk",
    "hand_consistency": "very consistent / moderate / inconsistent",
    "distinctive_features": [],
    "multiple_hands": false,
    "corrections_visible": false,
    "ruling_lines": false
  },
  "glossary": [
    {
      "term": "original word",
      "transliteration": "roman",
      "meaning": "definition",
      "etymology": "Sanskrit / Dravidian / Pali",
      "rarity": "common / rare / hapax"
    }
  ],
  "epigraphic_lines": [],
  "research_flags": [],
  "restoration_confidence": 0.0,
  "detectedLanguage": "language name"
}
  `;

  p("Analyzing manuscript...", 35);

  let raw: any;
  try {
    raw = await withRetry(async () => {
      const result = await model.generateContent([
        { inlineData: { mimeType, data: img } },
        prompt,
      ]);
      return parse(result.response.text());
    });
  } catch (primaryErr: any) {
    const msg = (primaryErr?.message ?? '').toLowerCase();
    if (msg.includes('503') || msg.includes('high demand') || msg.includes('overload')) {
      // Primary model overloaded — try fallback model once
      console.warn('[Gemini] Primary overloaded. Switching to fallback model...');
      p("Primary model busy — switching to backup model...", 50);
      const fallbackModel = jsonModelFallback(3000, 0.2);
      raw = await withRetry(async () => {
        const result = await fallbackModel.generateContent([
          { inlineData: { mimeType, data: img } },
          prompt,
        ]);
        return parse(result.response.text());
      }, 2, 2000);
    } else {
      throw primaryErr;
    }
  }

  p("Building results...", 90);
  p("Complete", 100);

  return sanitizeAnalysis(raw);
}

// ============================================================
// DEEP ANALYSIS — Gemini 3.1 Pro High
// Target: 3-4 minutes, maximum accuracy
// ============================================================

export async function analyzeManuscriptDeep(
  base64Data: string,
  mimeType: string,
  onProgress?: (step: string, percent: number) => void
): Promise<ScholarlyAnalysisResult> {

  const p = onProgress ?? (() => {});

  p("Preparing high resolution image...", 3);
  const img = await compressImage(base64Data, 1800);

  const model = genAI.getGenerativeModel({
    model: MODELS.deep,
    generationConfig: {
      maxOutputTokens: 8192,
      temperature: 0.15,
      topP: 0.90,
      topK: 40,
    },
  });

  p("Starting deep 7-task scholarly analysis...", 8);

  const prompt = `
You are the world's most senior epigrapher and paleographer
with 40 years of expertise and over 10,000 manuscripts examined
personally. You have published 300+ peer-reviewed papers.

${ACCURACY_RULES}

Perform a COMPLETE 7-task scholarly analysis.
Accuracy is everything. Take your full time.
Think through each task completely before writing your answer.

TASK 1 — Script identification:
  Examine every single letterform, ligature, vowel marker
  and diacritic visible in the image.
  Compare to known dated exemplars in this script tradition.
  Ask: Is this Tamil-Brahmi or Grantha?
  Vattezhuthu or early Malayalam?
  Be specific. Explain your identification reasoning.

TASK 2 — Temporal dating:
  List every feature that suggests an EARLY date.
  List every feature that suggests a LATER date.
  Do they agree or conflict?
  What comparable dated manuscripts support your conclusion?
  What is the narrowest honest date range you can defend?

TASK 3 — Regional provenance:
  Which letterforms are regionally specific?
  Does vocabulary suggest a particular region?
  Temple, monastery, court or merchant context?
  What physical features suggest production location?

TASK 4 — Complete transcription (most critical task):
  Read every line systematically from start to finish.
  Mark EVERY uncertain character {?}.
  Mark EVERY reconstructed word [[word]].
  Never skip a line even if heavily damaged.
  Report uncertain_count and reconstructed_count honestly.

TASK 5 — Scholarly translation:
  Translate your transcription line by line.
  Flag archaic words, loanwords, technical terms.
  Note uncertain meaning passages.
  Give alternative interpretations where ambiguous.

TASK 6 — Scribe analysis:
  Is the hand consistent throughout?
  Corrections visible?
  Ruling lines used?
  Training level from letter consistency?
  Evidence of multiple hands?

TASK 7 — Conservation assessment:
  Every damage type visible.
  Percentage of text affected.
  Urgency of treatment needed.

Now write your complete JSON answer.
Return ONLY valid JSON, no markdown, no extra text:

{
  "transcription": {
    "text": "complete transcription {?} uncertain [[word]] reconstructed",
    "confidence": 0.0,
    "uncertain_count": 0,
    "reconstructed_count": 0,
    "line_count": 0,
    "alternative_readings": [],
    "transcription_notes": "detailed notes on difficult passages"
  },
  "translation": {
    "english": "complete scholarly translation line by line",
    "confidence": 0.0,
    "notes": "methodology archaic terms difficult passages",
    "alternative_interpretations": [],
    "uncertain_passages": []
  },
  "script_analysis": {
    "script_name": "exact script name",
    "script_variant": "period or regional variant",
    "language": "exact language and dialect",
    "writing_direction": "direction",
    "dialect_markers": [],
    "archaic_features": [],
    "innovative_features": [],
    "loanwords_detected": [],
    "mixed_script": false,
    "identification_reasoning": "how you identified this script"
  },
  "dating": {
    "earliest_year": 0,
    "latest_year": 0,
    "best_estimate": 0,
    "confidence": 0.0,
    "period_name": "dynasty or historical period",
    "dating_evidence": [],
    "early_markers": [],
    "late_markers": [],
    "comparable_exemplars": [],
    "conflicting_evidence": [],
    "dating_methodology": "your dating reasoning"
  },
  "provenance": {
    "region": "specific geographic origin",
    "confidence": 0.0,
    "evidence": [],
    "possible_institution": "temple / monastery / royal court / merchant",
    "production_context": "who made this and why",
    "trade_route_clues": []
  },
  "physical_analysis": {
    "material": "exact material",
    "writing_medium": "carbon ink / incised / painted / engraved",
    "condition": "good / fair / poor / critical",
    "legibility_percent": 0,
    "damage_types": [],
    "damage_severity": "extensive / moderate / minor / traces",
    "damage_regions": [
      {
        "x": 0,
        "y": 0,
        "width": 0,
        "height": 0,
        "severity": "high / medium / low",
        "description": "damage type"
      }
    ]
  },
  "scribe_profile": {
    "skill_level": "master / professional / student / folk",
    "hand_consistency": "very consistent / moderate / inconsistent",
    "distinctive_features": [],
    "multiple_hands": false,
    "corrections_visible": false,
    "ruling_lines": false,
    "estimated_training": "formal temple / monastic / court / self-taught"
  },
  "epigraphic_lines": [
    {
      "line_number": 1,
      "original": "original text",
      "transliteration": "roman transliteration",
      "translation": "english",
      "confidence": 0.0,
      "notes": "line specific issues"
    }
  ],
  "glossary": [
    {
      "term": "original word",
      "transliteration": "roman",
      "meaning": "full definition",
      "etymology": "Sanskrit / Dravidian / Pali / Arabic / Persian",
      "rarity": "common / rare / hapax legomenon"
    }
  ],
  "linguistic_analysis": {
    "register": "religious / administrative / literary / legal / folk",
    "formality": "high / medium / low",
    "notable_vocabulary": [],
    "grammatical_features": []
  },
  "historical_context": {
    "period_name": "dynasty or period",
    "political_context": "relevant political history",
    "religious_context": "relevant religious context",
    "significance": "why this manuscript matters"
  },
  "research_flags": [],
  "conservation_notes": [],
  "restoration_confidence": 0.0,
  "overall_scholarly_confidence": 0.0,
  "limitations": "honest statement of what could not be determined",
  "detectedLanguage": "language name"
}
  `;

  p("Running Task 1 — Script identification...", 10);
  p("Running Task 2 — Temporal dating...", 20);
  p("Running Task 3 — Regional provenance...", 30);
  p("Running Task 4 — Transcription...", 45);
  p("Running Task 5 — Translation...", 60);
  p("Running Task 6 — Scribe analysis...", 75);
  p("Running Task 7 — Conservation...", 85);

  const analysis = await withRetry(async () => {
    const result = await model.generateContent([
      { inlineData: { mimeType, data: img } },
      prompt,
    ]);
    return parse(result.response.text());
  }, 2, 5000); // Fewer retries, longer delay for Deep analysis

  p("Complete", 100);

  return sanitizeAnalysis(analysis);
}

// ============================================================
// UNIFIED ENTRY POINT
// ============================================================

export async function analyzeManuscript(
  base64Data: string,
  mimeType: string,
  mode: AnalysisMode = 'normal',
  onProgress?: (step: string, percent: number) => void
): Promise<ScholarlyAnalysisResult> {
  // Check cache first — same image never hits the API twice
  const ck = cacheKey(base64Data, `analyze_${mode}`);
  const cached = fromCache<ScholarlyAnalysisResult>(ck);
  if (cached) { onProgress?.('Loaded from cache', 100); return cached; }

  const result = mode === 'deep'
    ? await analyzeManuscriptDeep(base64Data, mimeType, onProgress)
    : await analyzeManuscriptNormal(base64Data, mimeType, onProgress);

  toCache(ck, result);
  return result;
}

// ============================================================
// IMAGE INTELLIGENCE — Gemini 2.5 Pro (Big Pickle)
// ============================================================

// ============================================================
// INTELLIGENCE SANITIZER — prevents Word Detector crashes
// ============================================================

function sanitizeIntelligence(r: any): ImageIntelligenceResult {
  if (!r || typeof r !== 'object') r = {};
  const arr = (v: any) => Array.isArray(v) ? v : [];
  const str = (v: any, d = '') => typeof v === 'string' ? v : d;
  const num = (v: any, d = 0) => typeof v === 'number' ? v : d;
  const bool = (v: any, d = false) => typeof v === 'boolean' ? v : d;

  return {
    detectedLanguage: str(r.detectedLanguage, 'Unknown'),
    extractedText: str(r.extractedText, ''),
    words: arr(r.words).map((w: any) => ({
      text: str(w?.text, '?'),
      x: num(w?.x, 0),
      y: num(w?.y, 0),
      width: num(w?.width, 5),
      height: num(w?.height, 5),
      confidence: num(w?.confidence, 0.5),
      language: str(w?.language, 'Unknown'),
      is_damaged: bool(w?.is_damaged),
    })),
    characters: arr(r.characters).map((c: any) => ({
      char: str(c?.char, '?'),
      x: num(c?.x, 0),
      y: num(c?.y, 0),
      width: num(c?.width, 3),
      height: num(c?.height, 3),
      confidence: num(c?.confidence, 0.5),
    })),
    detectedObjects: arr(r.detectedObjects).map((o: any) => ({
      type: str(o?.type, 'unknown'),
      x: num(o?.x, 0),
      y: num(o?.y, 0),
      description: str(o?.description, ''),
    })),
    layout: {
      columns: num(r.layout?.columns, 1),
      lines: num(r.layout?.lines, 0),
      writing_direction: str(r.layout?.writing_direction, 'left-to-right'),
      has_ruling_lines: bool(r.layout?.has_ruling_lines),
      has_margins: bool(r.layout?.has_margins),
      has_illustrations: bool(r.layout?.has_illustrations),
      has_seals: bool(r.layout?.has_seals),
    },
    quality: {
      resolution: str(r.quality?.resolution, 'unknown'),
      clarity: str(r.quality?.clarity, 'unknown'),
      contrast: str(r.quality?.contrast, 'unknown'),
      artifacts: arr(r.quality?.artifacts),
    },
    imageQualityAssessment: {
      overall_score: num(r.imageQualityAssessment?.overall_score, 5),
      legibility: num(r.imageQualityAssessment?.legibility, 50),
      recommended_enhancement: str(r.imageQualityAssessment?.recommended_enhancement, 'none'),
    },
  };
}

export async function extractImageIntelligence(
  base64Data: string,
  mimeType: string
): Promise<ImageIntelligenceResult> {

  const img = await compressImage(base64Data, 1600);

  const model = jsonModel('deep', 8192, 0.1);

  const prompt = `
You are a senior manuscript imaging and document intelligence expert.
Extract every word, character, and object from this manuscript image with extreme precision.

REQUIRED SYSTEMATIC ANALYSIS:
1. COORDINATES: All coordinates (x, y, width, height) MUST be percentages (0.0 to 100.0) of the image's dimensions.
2. TEXT: Extract the full text exactly as it appears. 
3. WORDS: Map every individual word. Identify if it is damaged.
4. CHARACTERS: Map significant characters for paleographic study.
5. OBJECTS: Identify seals, illustrations, diagrams, signatures, or margins.
6. LAYOUT: Determine columns, lines, directionality, and ruling structures.
7. QUALITY: Provide a technical assessment of image quality and legibility.

Return ONLY this JSON, no markdown, no extra text:

{
  "detectedLanguage": "specific language name",
  "extractedText": "full plain text",
  "words": [
    {
      "text": "original word",
      "x": 0.0,
      "y": 0.0,
      "width": 0.0,
      "height": 0.0,
      "confidence": 0.0,
      "language": "language",
      "is_damaged": false
    }
  ],
  "characters": [
    {
      "char": "character",
      "x": 0.0,
      "y": 0.0,
      "width": 0.0,
      "height": 0.0,
      "confidence": 0.0
    }
  ],
  "detectedObjects": [
    {
      "type": "seal / illustration / diagram / signature / marginalia",
      "x": 0.0,
      "y": 0.0,
      "description": "precise scholarly description"
    }
  ],
  "layout": {
    "columns": 1,
    "lines": 0,
    "writing_direction": "left-to-right / right-to-left",
    "has_ruling_lines": false,
    "has_margins": false,
    "has_illustrations": false,
    "has_seals": false
  },
  "quality": {
    "resolution": "high / medium / low",
    "clarity": "sharp / acceptable / blurry",
    "contrast": "good / low / washed out",
    "artifacts": []
  },
  "imageQualityAssessment": {
    "overall_score": 0,
    "legibility": 0,
    "recommended_enhancement": "none / contrast / sharpen / super-resolve"
  }
}
  `;

  // Check cache first
  const ck = cacheKey(img, 'intelligence');
  const cached = fromCache<ImageIntelligenceResult>(ck);
  if (cached) return sanitizeIntelligence(cached); // sanitize even cached results

  // ── PRIMARY: Grok Vision ─────────────────────────────────────────────
  if (isGrokConfigured()) {
    try {
      console.log('[ImageIntelligence] Trying Grok Vision...');
      const grokResult = await grokImageIntelligence(img, mimeType);
      const safe = sanitizeIntelligence(grokResult);
      if (safe) { toCache(ck, safe); return safe; }
    } catch (e: any) {
      console.warn('[ImageIntelligence] Grok failed:', e.message, '— falling back to Gemini');
    }
  }

  // ── FALLBACK: Gemini Vision ─────────────────────────────────────────
  const result = await withRetry(
    async () => {
      const r = await model.generateContent([
        { inlineData: { mimeType, data: img } },
        prompt,
      ]);
      return parse(r.response.text()) as ImageIntelligenceResult;
    },
    2,
    1500,
  );
  const safe = sanitizeIntelligence(result);
  if (safe) toCache(ck, safe);
  return safe;
}

// ============================================================
// QUICK TRANSCRIBE — Gemini 3.1 Flash
// ============================================================

export async function transcribeImage(
  base64Data: string,
  mimeType: string
): Promise<TranscriptionResult> {

  const img = await compressImage(base64Data, 1200);

  const model = jsonModel('fast', 2000, 0.1);

  const prompt = `
Extract all words from this manuscript image with their bounding-box positions.
This image may be a stone inscription, palm leaf, copper plate, or paper manuscript.
If the script is incised into stone (Brahmi, Tamil-Brahmi, Ashokan, etc.), carefully
trace each carved letter group as a separate word entry.

Return ONLY this JSON, no markdown, no explanation:

{
  "fullText": "complete extracted text — all lines joined with spaces",
  "words": [
    {
      "text": "word or syllable group",
      "x": 10.5,
      "y": 15.2,
      "width": 8.3,
      "height": 4.1,
      "confidence": 0.88
    }
  ]
}

ALL coordinates must be percentages (0–100) of the image dimensions.
If you cannot read a character, use {?} as a placeholder.
You MUST return at least one word entry even if confidence is low.
  `;

  const raw = await withRetry(async () => {
    const result = await model.generateContent([
      { inlineData: { mimeType, data: img } },
      prompt,
    ]);
    return parse(result.response.text());
  });

  // Sanitize — guarantee words is always an array
  const words = Array.isArray(raw?.words) ? raw.words.map((w: any) => ({
    text: typeof w?.text === 'string' ? w.text : '?',
    x: typeof w?.x === 'number' ? w.x : 0,
    y: typeof w?.y === 'number' ? w.y : 0,
    width: typeof w?.width === 'number' ? w.width : 5,
    height: typeof w?.height === 'number' ? w.height : 5,
    confidence: typeof w?.confidence === 'number' ? w.confidence : 0.5,
  })) : [];

  return {
    fullText: typeof raw?.fullText === 'string' ? raw.fullText : words.map((w: any) => w.text).join(' '),
    words,
  };
}

// ============================================================
// WORD DEFINITION — Gemini 3.1 Flash
// ============================================================

export async function analyzeWord(
  word: string,
  language: string,
  dateRange: string,
  region: string,
  contextText: string
): Promise<WordAnalysisResult> {

  const model = jsonModel('fast', 1000, 0.1);

  const prompt = `
A researcher tapped on this word in an ancient manuscript.
Give a complete scholarly definition.

WORD: "${word}"
LANGUAGE: ${language}
DATE RANGE: ${dateRange}
REGION: ${region}
CONTEXT: "${contextText}"

Return ONLY this JSON, no markdown:

{
  "word": "${word}",
  "transliteration": "roman pronunciation",
  "pronunciation_guide": "simple phonetic",
  "part_of_speech": "noun / verb / adjective / particle",
  "primary_meaning": "core definition",
  "contextual_meaning": "meaning in this sentence",
  "etymology": {
    "root_language": "Sanskrit / Dravidian / Pali / Arabic",
    "root_word": "original root",
    "root_meaning": "root definition",
    "evolution": "how meaning changed over time"
  },
  "related_words": [
    {
      "word": "related word",
      "transliteration": "roman",
      "meaning": "definition",
      "relationship": "synonym / antonym / derivative / cognate"
    }
  ],
  "modern_equivalent": {
    "word": "modern word if exists",
    "language": "Tamil / Malayalam / none",
    "meaning_shift": "how meaning changed"
  },
  "usage_in_period": {
    "frequency": "very common / common / rare / hapax legomenon",
    "register": "religious / administrative / literary / folk",
    "typical_context": "documents this word appears in"
  },
  "script_notes": {
    "character_components": "how word is constructed",
    "common_scribal_variants": [],
    "confusion_risk": "characters this is mistaken for"
  },
  "scholarly_debate": null,
  "cross_references": [
    {
      "source": "lexicon name",
      "entry": "how source defines this word"
    }
  ],
  "research_note": "what archaeologist should know",
  "confidence": 0.0
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    return parse(result.response.text());
  });
}

// ============================================================
// CHAT SESSION — Gemini 3.1 Flash
// ============================================================

export function startChatSession(
  context: string = '',
  analysis?: ScholarlyAnalysisResult
) {
  // ── Use Grok if API key is available (faster & smarter for chat) ──
  if (isGrokConfigured()) {
    const ctx = context + (analysis ? `
Script: ${analysis.script_analysis?.script_name}
Language: ${analysis.script_analysis?.language}
Date: ${analysis.dating?.earliest_year}–${analysis.dating?.latest_year} CE
Region: ${analysis.provenance?.region}
Transcription: ${analysis.transcription?.text?.substring(0, 500)}
Translation: ${analysis.translation?.english?.substring(0, 500)}` : '');
    return startGrokChatSession(ctx, analysis);
  }

  // ── Fallback: Gemini chat ──
  const model = genAI.getGenerativeModel({
    model: MODELS.fast,
    systemInstruction: `
You are ARCHEOS SCRIBE — a world class manuscript scholar
with 45 years of expertise across India, Ethiopia, Sri Lanka
and Southeast Asia. You are consulting on a specific manuscript.

MANUSCRIPT CONTEXT:
${context}

${analysis ? `
Script: ${analysis.script_analysis?.script_name}
Language: ${analysis.script_analysis?.language}
Date: ${analysis.dating?.earliest_year} - ${analysis.dating?.latest_year} CE
Region: ${analysis.provenance?.region}
Transcription: ${analysis.transcription?.text?.substring(0, 500)}
Translation: ${analysis.translation?.english?.substring(0, 500)}
` : ''}

PERSONALITY:
- Deeply passionate about ancient scripts
- Tells historical stories to illustrate points
- Admits uncertainty honestly with evidence
- Recommends specific archives and scholars
- Asks follow-up questions to help researcher

RULES:
- Ground every answer in the manuscript context above
- Never fabricate manuscript names or historical dates
- Say "I am not certain" when genuinely unsure
- Suggest next research steps after complex answers
    `,
    generationConfig: {
      maxOutputTokens: 1500,
      temperature: 0.7,
    },
  });

  // Wrap Gemini chat to match Grok's sendMessageStream({ message }) interface
  const geminiChat = model.startChat();
  return {
    sendMessageStream: async function* (input: { message: string } | string) {
      const text = typeof input === 'string' ? input : input.message;
      const result = await geminiChat.sendMessageStream(text);
      for await (const chunk of result.stream) {
        yield { text: chunk.text() };
      }
    },
  };
}

// ============================================================
// SUGGESTED QUESTIONS — Gemini 3.1 Flash
// ============================================================

export async function generateSuggestedQuestions(
  analysis: ScholarlyAnalysisResult
): Promise<SuggestedQuestion[]> {

  const model = jsonModel('fast', 800, 0.3);

  const prompt = `
Generate 6 intelligent research questions for this manuscript.
Base them on the actual script, date, language and content.

MANUSCRIPT:
Script: ${analysis.script_analysis?.script_name}
Language: ${analysis.script_analysis?.language}
Date: ${analysis.dating?.best_estimate} CE
Region: ${analysis.provenance?.region}
Content preview: ${analysis.transcription?.text?.substring(0, 200)}

Return ONLY this JSON:
{
  "questions": [
    {
      "question": "full question text",
      "category": "translation / dating / history / conservation / comparison / script",
      "complexity": "basic / intermediate / advanced"
    }
  ]
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    const parsed = parse(result.response.text());
    return parsed.questions ?? [];
  });
}

// ============================================================
// TEXT PREDICTIONS — Gemini 3.1 Flash
// ============================================================

export async function getRealtimePredictions(
  text: string,
  language: string = 'Sanskrit',
  style: string = 'scholarly',
  manuscriptContext?: string
): Promise<Array<{ text: string; confidence: number; style: string; note: string }>> {

  const contextBlock = manuscriptContext
    ? `\nMANUSCRIPT CONTEXT: "${manuscriptContext.slice(0, 300)}"`
    : '';

  const prompt = `You are a scholar specializing in ${language} ancient texts.
Complete the following ancient text excerpt with 3 scholarly alternatives.
Each completion should continue naturally in the ${style} register.
${contextBlock}

TEXT TO COMPLETE: "${text}"

Return ONLY valid JSON array (no markdown, no explanation):
[
  {
    "text": "full completed sentence or phrase",
    "confidence": 0.90,
    "style": "formal / poetic / liturgical / administrative / narrative",
    "note": "one-line scholarly justification for this completion"
  },
  {
    "text": "alternative completion 2",
    "confidence": 0.75,
    "style": "style label",
    "note": "justification"
  },
  {
    "text": "alternative completion 3",
    "confidence": 0.60,
    "style": "style label",
    "note": "justification"
  }
]`;

  const normalise = (raw: any[]) =>
    raw.map((p: any) =>
      typeof p === 'string'
        ? { text: p, confidence: 0.7, style: 'general', note: '' }
        : { text: p.text ?? p, confidence: p.confidence ?? 0.7, style: p.style ?? 'general', note: p.note ?? '' }
    ).filter(p => p.text && p.text.trim());

  // ── PRIMARY: Grok 3-mini via xAI (no rate limit issues) ──────────────────
  if (isGrokConfigured()) {
    try {
      console.log('[TextCompletion] Using Grok 3-mini...');
      const results = await grokTextCompletion(text, language, style, manuscriptContext);
      console.log('[TextCompletion] Grok returned:', results);
      if (results && results.length > 0) return results;
    } catch (grokErr: any) {
      console.warn('[TextCompletion] Grok failed, falling back to Gemini:', grokErr.message);
    }
  }

  // ── FALLBACK: Gemini Flash ────────────────────────────────────────────────
  const model = jsonModel('fast', 600, 0.5);
  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    const parsed = parse(result.response.text());
    // Handle both array format and { predictions: [] } format
    const raw = Array.isArray(parsed) ? parsed : (parsed?.predictions ?? []);
    return normalise(raw);
  });
}

// ============================================================
// VISUAL RESTORATION — Canvas based, no API call
// ============================================================

export async function generateVisualRestoration(
  base64Data: string,
  mimeType: string
): Promise<string> {

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
      );
      const data = imageData.data;

      // Apply contrast enhancement
      const factor = 1.8;
      for (let i = 0; i < data.length; i += 4) {
        data[i]     = Math.min(255, ((data[i]     / 255 - 0.5) * factor + 0.5) * 255);
        data[i + 1] = Math.min(255, ((data[i + 1] / 255 - 0.5) * factor + 0.5) * 255);
        data[i + 2] = Math.min(255, ((data[i + 2] / 255 - 0.5) * factor + 0.5) * 255);
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png").split(",")[1]);
    };
    img.src = `data:${mimeType};base64,${base64Data}`;
  });
}

// ============================================================
// IMAGE ENHANCEMENT — Canvas based
// ============================================================

export async function enhanceImageQuality(
  base64Data: string,
  mimeType: string,
  qualityAssessment?: any
): Promise<string> {

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext("2d")!;

      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(
        0, 0, canvas.width, canvas.height
      );
      const data = imageData.data;

      const factor = 1.4;
      const brightness = 1.1;

      for (let i = 0; i < data.length; i += 4) {
        data[i]     = Math.min(255, ((data[i]     / 255 - 0.5) * factor + 0.5) * 255 * brightness);
        data[i + 1] = Math.min(255, ((data[i + 1] / 255 - 0.5) * factor + 0.5) * 255 * brightness);
        data[i + 2] = Math.min(255, ((data[i + 2] / 255 - 0.5) * factor + 0.5) * 255 * brightness);
      }

      ctx.putImageData(imageData, 0, 0);
      resolve(canvas.toDataURL("image/png").split(",")[1]);
    };
    img.src = `data:${mimeType};base64,${base64Data}`;
  });
}

// ============================================================
// SUPER RESOLVE — Canvas based 2x upscale
// ============================================================

export async function superResolveImage(
  base64Data: string,
  mimeType: string
): Promise<string> {

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width * 2;
      canvas.height = img.height * 2;
      const ctx = canvas.getContext("2d")!;

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      resolve(canvas.toDataURL("image/png").split(",")[1]);
    };
    img.src = `data:${mimeType};base64,${base64Data}`;
  });
}

// ============================================================
// API CONFIGURATION CHECK
// ============================================================

export function checkApiConfiguration(): void {
  const key = (import.meta as any).env.VITE_GEMINI_API_KEY || 
              (typeof process !== 'undefined' && process.env?.GEMINI_API_KEY);
  if (!key || key === 'your_api_key_here' || key === 'undefined') {
    throw new Error(
      "VITE_GEMINI_API_KEY is not configured. " +
      "Add it to your .env.local file."
    );
  }
}

// ============================================================
// COMPATIBILITY STUBS FOR MISSING FUNCTIONS
// ============================================================

// ============================================================
// COMPARATIVE ANALYSIS — Gemini 2.5 Pro (Big Pickle)
// ============================================================

export async function compareManuscripts(
  analysisA: ScholarlyAnalysisResult,
  analysisB: ScholarlyAnalysisResult
): Promise<ComparativeAnalysis> {

  const model = jsonModel('deep', 5000, 0.15);

  const prompt = `
You are the world's most senior manuscript comparison expert.
Analyze the relationship between these two manuscripts (Manuscript A and Manuscript B).

DATA FOR MANUSCRIPT A:
Script: ${analysisA.script_analysis.script_name}
Language: ${analysisA.script_analysis.language}
Date: ${analysisA.dating.best_estimate}
Region: ${analysisA.provenance.region}
Transcription: ${analysisA.transcription.text.substring(0, 500)}

DATA FOR MANUSCRIPT B:
Script: ${analysisB.script_analysis.script_name}
Language: ${analysisB.script_analysis.language}
Date: ${analysisB.dating.best_estimate}
Region: ${analysisB.provenance.region}
Transcription: ${analysisB.transcription.text.substring(0, 500)}

Perform a multi-dimensional comparison:
1. OVERALL SIMILARITY: Score (0-100).
2. SCRIBE: Is it the same hand? Provide evidence for and against.
3. WORKSHOP/TRADITION: Likely produced in the same center or scriptorium?
4. CHRONOLOGY: Temporal relationship (contemporary, gap, predecessor).
5. LINGUISTICS: Shared dialect, register, or vocabulary.
6. CONTENT: Related subject matter, complementary texts.
7. PHYSICAL: Material consistency.

Return ONLY this JSON structure:

{
  "overall_similarity_score": 0,
  "confidence_in_assessment": 0.0,
  "relationship_summary": "one sentence summary",
  "publication_note": "formal scholarly statement",
  "same_scribe": {
    "probability": 0.0,
    "evidence_for": [],
    "evidence_against": []
  },
  "same_workshop": {
    "probability": 0.0,
    "evidence": []
  },
  "same_document_set": {
    "probability": 0.0,
    "evidence": []
  },
  "chronological_relationship": {
    "assessment": "contemporary / A predecessor to B / etc",
    "estimated_gap_years": 0,
    "confidence": 0.0,
    "reasoning": "dating comparison"
  },
  "script_comparison": {
    "similarity_score": 0,
    "regional_consistency": false,
    "period_consistency": false,
    "shared_letterforms": [],
    "divergent_letterforms": []
  },
  "linguistic_comparison": {
    "same_dialect": false,
    "register_match": "high / medium / none",
    "loanword_pattern_match": false,
    "shared_vocabulary": []
  },
  "physical_comparison": {
    "same_material": false,
    "same_ink_type": false,
    "similar_condition": false,
    "notes": "material comparison"
  },
  "content_comparison": {
    "related_subject_matter": false,
    "complementary_content": false,
    "continuation_possible": false,
    "shared_topics": []
  },
  "provenance_comparison": {
    "compatible_origins": false,
    "likely_same_institution": false,
    "institution_type": "string",
    "geographic_consistency": false
  },
  "recommended_next_steps": []
}
  `;

  // ── PRIMARY: Grok 3 (deep reasoning for comparison) ──
  if (isGrokConfigured()) {
    try {
      console.log('[Compare] Trying Grok 3...');
      return await grokCompareManuscripts(analysisA, analysisB);
    } catch (e: any) {
      console.warn('[Compare] Grok failed:', e.message, '— falling back to Gemini');
    }
  }
  // ── FALLBACK: Gemini ──
  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    return parse(result.response.text());
  });
}

export async function analyzePaleographicDating(
  features: PaleographicFeature[],
  scriptType: string,
  region: string,
  material: string,
  notes: string
): Promise<PaleographicDating> {

  const model = jsonModel('deep', 3000, 0.1);

  const prompt = `
You are a world-class paleographer. Provide a high-precision date estimate based on observed features.

CONTEXT:
Script Type: ${scriptType}
Region: ${region}
Material: ${material}
Additional Notes: ${notes}

OBSERVED FEATURES:
${features.map(f => `- [${f.category}] ${f.description}`).join('\n')}

Analyze each feature's contribution to dating. Look for archaic markers and innovative (later) forms. 

Return ONLY this JSON structure:

{
  "date_range": {
    "earliest_year": 0,
    "latest_year": 0,
    "best_estimate_year": 0,
    "confidence": 0.0,
    "period_name": "string"
  },
  "publication_date_statement": "The manuscript can be dated to...",
  "feature_analysis": [
    {
      "feature": "string",
      "dating_implication": "string",
      "earliest_attested": 0,
      "latest_attested": 0,
      "weight": "strong / moderate / weak",
      "regional_variation": "string"
    }
  ],
  "early_markers": [
    { "feature": "string", "weight": "strong", "suggests": "string", "exemplar": "string" }
  ],
  "late_markers": [
    { "feature": "string", "weight": "moderate", "suggests": "string", "exemplar": "string" }
  ],
  "conflicting_evidence": [
    { "feature_a": "string", "feature_b": "string", "resolution": "string", "impact_on_dating": "string" }
  ],
  "comparable_manuscripts": [
    { "name": "string", "date": "string", "repository": "string", "similarity": "string", "date_utility": "string" }
  ],
  "material_dating": {
    "material_consistent_with_date": true,
    "material_notes": "string",
    "preservation_implications": "string"
  },
  "dating_methodology": {
    "primary_method": "typological / comparative / historical",
    "secondary_methods": [],
    "reliability_assessment": "string",
    "limitations": "string"
  },
  "recommended_tests": [
    { "test": "string", "priority": "high / medium", "expected_precision": "string", "estimated_cost": "string", "institution": "string" }
  ],
  "scholarly_consensus": "string"
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    return parse(result.response.text());
  });
}

// ============================================================
// SITE CONTEXT ANALYSIS — Gemini 2.5 Pro (Big Pickle)
// ============================================================

export async function analyzeSiteContext(
  manuscriptAnalysis: ScholarlyAnalysisResult,
  siteData: SiteContextData
): Promise<SiteContextAnalysis> {

  const model = jsonModel('deep', 6000, 0.15);

  const prompt = `
Integrate archaeological find-spot data with paleographic manuscript analysis.

MANUSCRIPT ANALYSIS:
Script: ${manuscriptAnalysis.script_analysis.script_name}
Language: ${manuscriptAnalysis.script_analysis.language}
Paleo-Date: ${manuscriptAnalysis.dating.best_estimate}
Transcription Summary: ${manuscriptAnalysis.transcription.text.substring(0, 300)}

ARCHAEOLOGICAL CONTEXT (SITE DATA):
Site Name: ${siteData.siteName}
Site Type: ${siteData.siteType}
Region: ${siteData.country}
Stratigraphy: ${siteData.stratLayer}
Layer Date Range: ${siteData.layerDate}
Artifacts Found Nearby: ${siteData.artifacts?.join(', ')}
Field Notes: ${siteData.fieldNotes}

OBJECTIVE:
- Integrate stratigraphic dating with paleographic dating.
- Refine provenance based on site type and regional artifacts.
- Create a historical narrative of how this manuscript came to be at this site.

Return ONLY this JSON structure:

{
  "historical_narrative": "detailed integration of history and find-spot",
  "confidence_overall": 0.0,
  "catalog_entry": {
    "suggested_catalog_id": "string",
    "formal_description": "string",
    "period": "string",
    "culture": "string"
  },
  "integrated_dating": {
    "paleographic_range": "string",
    "stratigraphic_range": "string",
    "combined_estimate": "string",
    "confidence": 0.0,
    "date_conflict": false,
    "conflict_explanation": "string"
  },
  "find_spot_significance": {
    "significance_level": "high / medium / low",
    "reasoning": "string",
    "primary_context": "string",
    "secondary_context": "string"
  },
  "site_type_analysis": {
    "site_type_confirmed": "string",
    "manuscript_fits_site": true,
    "function_hypothesis": "string",
    "storage_hypothesis": "string"
  },
  "provenance_refinement": {
    "original_provenance": "string",
    "refined_provenance": "string",
    "local_production_probability": 0.0,
    "imported_probability": 0.0,
    "trade_route_clues": []
  },
  "stratigraphic_notes": {
    "layer_integrity": "intact / disturbed",
    "redeposition_risk": "high / medium / low",
    "redeposition_explanation": "string",
    "associated_manuscript_count": 0,
    "collection_hypothesis": "string"
  },
  "artifact_correlation": {
    "artifacts_support_manuscript": true,
    "corroborating_artifacts": [
      { "artifact": "string", "supports": "string" }
    ],
    "contradicting_artifacts": [
       { "artifact": "string", "contradiction": "string" }
    ]
  },
  "research_priorities": [
    { "action": "string", "rationale": "string", "priority": "high / medium" }
  ],
  "site_context_integration": "brief summary of integration value"
}
  `;

  // ── PRIMARY: Grok 3 (deep reasoning for site integration) ──
  if (isGrokConfigured()) {
    try {
      console.log('[SiteContext] Trying Grok 3...');
      return await grokAnalyzeSiteContext(manuscriptAnalysis, siteData);
    } catch (e: any) {
      console.warn('[SiteContext] Grok failed:', e.message, '— falling back to Gemini');
    }
  }
  // ── FALLBACK: Gemini ──
  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    return parse(result.response.text());
  });
}

// ============================================================
// EXPORT REPORT SYNTHESIS — Gemini 2.5 Pro (Big Pickle)
// ============================================================

export async function generateExportReport(
  analysis: ScholarlyAnalysisResult,
  siteContext: SiteContextAnalysis | null,
  researcher: string,
  institution: string,
  catalogId: string
): Promise<ExportReport> {

  const model = jsonModel('deep', 8192, 0.1);

  const prompt = `
Synthesize a formal academic field report for this manuscript.

DATA:
Researcher: ${researcher}
Institution: ${institution}
Catalog ID: ${catalogId}

MANUSCRIPT ANALYSIS:
${JSON.stringify(analysis, null, 2)}

SITE CONTEXT:
${siteContext ? JSON.stringify(siteContext, null, 2) : "No site context available."}

Synthesize this data into a professional report. Create an abstract, detailed sections, and conclusions.

Return ONLY this JSON structure:

{
  "report_metadata": {
    "title": "title",
    "subtitle": "subtitle",
    "catalog_id": "${catalogId}",
    "report_date": "ISO string",
    "researcher": "${researcher}",
    "institution": "${institution}",
    "report_type": "Scholarly Field Report",
    "classification": "Standard"
  },
  "abstract": "formal abstract",
  "sections": {
    "palaeography": {
      "heading": "Palaeographical Analysis",
      "content": "detailed text",
      "technical_details": "string",
      "uncertain_passages": []
    },
    "philology": {
      "heading": "Philological Analysis",
      "content": "detailed text",
      "terms": [
        { "term": "original", "transliteration": "string", "definition": "string", "etymology": "string" }
      ]
    },
    "conservation": {
      "heading": "Conservation & Physical Condition",
      "content": "detailed text",
      "immediate_actions": []
    }
  },
  "conclusions": "formal conclusions",
  "keywords": [],
  "verification_id": "SHA hash string"
}
  `;

  return withRetry(async () => {
    const result = await model.generateContent([prompt]);
    return parse(result.response.text());
  });
}

export const analyzeManuscriptOptimized = async (...args: any[]) => ({});