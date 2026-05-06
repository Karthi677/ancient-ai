/**
 * openRouterService.ts
 * Drop-in replacement for geminiService.ts using OpenRouter API.
 * All function signatures are identical — only the transport layer changes.
 *
 * Models used:
 *   gate / fast / ocr / word → google/gemini-2.0-flash-lite-001  (fast, cheap, vision)
 *   deep / analysis          → google/gemini-2.5-flash-preview    (best quality)
 *   chat                     → anthropic/claude-3-haiku            (conversational)
 */

// ============================================================
// OPENROUTER CONFIG
// ============================================================

const env = (import.meta as any).env ?? {};

const KEYS = {
  analysis:  env.VITE_OPENROUTER_ANALYSIS_KEY  ?? '',
  chat:      env.VITE_OPENROUTER_CHAT_KEY       ?? '',
  transcribe:env.VITE_OPENROUTER_TRANSCRIBE_KEY ?? '',
  gate:      env.VITE_OPENROUTER_GATECHECK_KEY  ?? '',
  batch:     env.VITE_OPENROUTER_BATCH_KEY      ?? '',
};

const MODELS = {
  // ── Gemini via OpenRouter (Primary — best for vision/ancient scripts)
  gate:   'google/gemini-2.0-flash-lite-001',       // ✅ fast vision
  fast:   'google/gemini-2.0-flash-001',             // ✅ vision capable
  deep:   'google/gemini-2.5-flash',                 // ✅ best quality
  ocr:    'google/gemini-2.0-flash-001',             // ✅ vision
  word:   'meta-llama/llama-3.1-8b-instruct:free',   // ✅ free text

  // ── Grok (xAI) via OpenRouter — No extra API key needed! ✅
  chat:         'x-ai/grok-3-mini',                  // 🔥 Grok for chat (fast + smart)
  predict:      'x-ai/grok-3-mini',                  // 🔥 Grok for text completion
  grok_vision:  'x-ai/grok-2-vision-1212',           // 🔥 Grok vision (image backup)
  grok_deep:    'x-ai/grok-3',                       // 🔥 Grok 3 (best reasoning)
};

const OR_BASE = 'https://openrouter.ai/api/v1/chat/completions';
const SITE_URL = 'https://archeos.ai';
const SITE_NAME = 'Archeos AI';

// ============================================================
// RE-EXPORT ALL TYPES from geminiService (types don't change)
// ============================================================
export type {
  AnalysisMode, Language, AnalysisResult, ImageGatekeeperResult,
  PreAnalysisResult, ScholarlyAnalysisResult, ImageIntelligenceResult,
  TranscriptionResult, WordAnalysisResult, SuggestedQuestion, Region,
  ScribeProfile, SiteContextData, SiteContextAnalysis, ExportReport,
  ExportSection, ComparativeAnalysis, OcrWord, PaleographicFeature,
  PaleographicDating, HistoricalEvent,
} from './geminiService';

// ============================================================
// CORE FETCH HELPER
// ============================================================

interface ORMessage {
  role: 'system' | 'user' | 'assistant';
  content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

async function orFetch(
  apiKey: string,
  model: string,
  messages: ORMessage[],
  maxTokens = 8192,
  temperature = 0.1,
): Promise<string> {
  let res: Response;
  try {
    res = await fetch(OR_BASE, {
      method: 'POST',
      mode: 'cors',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
        'HTTP-Referer': SITE_URL,
        'X-Title': SITE_NAME,
      },
      body: JSON.stringify({ model, messages, max_tokens: maxTokens, temperature }),
    });
  } catch (netErr: any) {
    // Network-level error (no internet, CORS blocked, DNS fail)
    throw new Error(`Network error calling OpenRouter: ${netErr?.message ?? 'Failed to fetch'}. Check your internet connection or API key.`);
  }

  if (!res.ok) {
    const errBody = await res.text().catch(() => res.statusText);
    throw new Error(`OpenRouter ${res.status}: ${errBody.slice(0, 200)}`);
  }

  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content ?? '';
  if (!text) throw new Error('[OpenRouter] Empty response from model');
  return text;
}

// ============================================================
// RETRY LOGIC
// ============================================================

async function withRetry<T>(
  fn: () => Promise<T>,
  maxRetries = 2,
  initialDelay = 1500,
): Promise<T> {
  let attempt = 0;
  let lastError: any;
  while (attempt <= maxRetries) {
    try { return await fn(); }
    catch (error: any) {
      lastError = error;
      attempt++;
      const isRateLimit = error?.message?.includes('429') || error?.message?.includes('rate');
      if (isRateLimit && attempt <= maxRetries) {
        const delay = initialDelay * Math.pow(2, attempt - 1);
        console.warn(`[OpenRouter] Rate limit. Retry ${attempt}/${maxRetries} in ${delay}ms…`);
        await new Promise(r => setTimeout(r, delay));
        continue;
      }
      if (attempt > maxRetries) throw lastError;
    }
  }
  throw lastError;
}

// ============================================================
// JSON PARSER (robust — handles markdown fences, prose)
// ============================================================

function parse(text: string): any {
  let clean = text.replace(/<thinking>[\s\S]*?<\/thinking>/gi, '').trim();
  clean = clean.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
  try { return JSON.parse(clean); } catch (_) {}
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
  throw new Error('Failed to parse OpenRouter response as JSON');
}

/**
 * Ensures every field App.tsx accesses has a safe default.
 * Prevents "Cannot read properties of undefined" crashes on partial AI responses.
 */
function sanitizeAnalysis(raw: any): any {
  if (!raw || typeof raw !== 'object') return {};
  const r = raw;
  // Ensure all array fields exist
  const arrFields = [
    'dialect_markers','archaic_features','dating_evidence','evidence',
    'alternative_readings','damage_types','damage_regions','conservation_notes',
    'research_flags','notable_habits','glossary','epigraphic_lines',
  ];
  if (!r.script_analysis) r.script_analysis = {};
  if (!r.dating) r.dating = {};
  if (!r.provenance) r.provenance = {};
  if (!r.transcription) r.transcription = {};
  if (!r.translation) r.translation = {};
  if (!r.physical_analysis) r.physical_analysis = {};
  if (!r.scribe_profile) r.scribe_profile = {};

  // Safe defaults for nested arrays
  r.script_analysis.dialect_markers   = r.script_analysis.dialect_markers   ?? [];
  r.script_analysis.archaic_features  = r.script_analysis.archaic_features  ?? [];
  r.dating.dating_evidence            = r.dating.dating_evidence             ?? [];
  r.provenance.evidence               = r.provenance.evidence               ?? [];
  r.transcription.alternative_readings= r.transcription.alternative_readings ?? [];
  r.physical_analysis.damage_types    = r.physical_analysis.damage_types    ?? [];
  r.physical_analysis.damage_regions  = r.physical_analysis.damage_regions  ?? [];
  r.scribe_profile.notable_habits     = r.scribe_profile.notable_habits     ?? [];
  r.glossary                          = Array.isArray(r.glossary)            ? r.glossary : [];
  r.epigraphic_lines                  = Array.isArray(r.epigraphic_lines)   ? r.epigraphic_lines : [];
  r.research_flags                    = Array.isArray(r.research_flags)     ? r.research_flags : [];
  r.conservation_notes                = Array.isArray(r.conservation_notes) ? r.conservation_notes : [];

  // Safe numeric defaults
  r.transcription.confidence          = r.transcription.confidence          ?? 0.7;
  r.transcription.uncertain_count     = r.transcription.uncertain_count     ?? 0;
  r.transcription.line_count          = r.transcription.line_count          ?? 1;
  r.physical_analysis.legibility_percent = r.physical_analysis.legibility_percent ?? 70;
  r.dating.earliest_year              = r.dating.earliest_year              ?? 1000;
  r.dating.latest_year                = r.dating.latest_year                ?? 1900;
  r.dating.best_estimate              = r.dating.best_estimate              ?? 1500;
  r.overall_scholarly_confidence      = r.overall_scholarly_confidence      ?? 0.6;
  r.restoration_confidence            = r.restoration_confidence            ?? 0.5;

  return r;
}


// Build OpenRouter image message (base64)
function imageMsg(base64: string, mimeType: string, prompt: string): ORMessage {
  return {
    role: 'user',
    content: [
      { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64}` } },
      { type: 'text', text: prompt },
    ],
  };
}

// ============================================================
// IMAGE COMPRESSION (unchanged from geminiService)
// ============================================================

export async function compressImage(base64: string, maxDim = 1536): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.88).split(',')[1]);
    };
    img.onerror = () => resolve(base64);
    img.src = `data:image/jpeg;base64,${base64}`;
  });
}

// ============================================================
// ACCURACY RULES (identical to geminiService)
// ============================================================

const ACCURACY_RULES = `
CRITICAL ACCURACY RULES:
1. Be specific: name exact script variants (e.g. "Bihar Devanagari" not just "Devanagari")
2. Narrow date ranges: aim for ±50 years if evidence supports it
3. Mark every uncertain character with {?} in transcription
4. Mark reconstructed text with [[word]]
5. Give confidence 0.0-1.0 honestly — do not inflate
6. For translation: flag archaic/uncertain vocabulary explicitly
7. Never invent manuscript names, dates, or scholar names
`.trim();

// ============================================================
// GATEKEEPER CHECK
// ============================================================

export async function runImageGatekeeperCheck(base64Data: string, mimeType: string) {
  const img = await compressImage(base64Data, 800);
  return withRetry(async () => {
    const prompt = `You are an image quality specialist for ancient manuscript analysis.
Examine this image and determine if it is suitable for scholarly analysis.
Return ONLY valid JSON, no markdown:
{
  "is_manuscript": true,
  "safe_to_analyze": true,
  "rejection_reason": null,
  "document_type": "manuscript|inscription|fragment|unknown",
  "script_family": "string",
  "estimated_script": "string",
  "language_guess": "string",
  "image_quality_score": 8,
  "legibility_percentage": 80,
  "enhancement_recommended": false,
  "enhancement_type": "none|denoise|contrast|deskew",
  "quick_date_estimate": "string",
  "issues": []
}`;
    const text = await orFetch(KEYS.gate, MODELS.gate, [imageMsg(img, mimeType, prompt)], 512, 0.1);
    return parse(text);
  });
}

// ============================================================
// PRE-ANALYSIS
// ============================================================

export async function performPreAnalysis(base64Data: string, mimeType: string) {
  const img = await compressImage(base64Data, 1200);
  return withRetry(async () => {
    const prompt = `You are a manuscript imaging specialist. Perform a rapid pre-analysis.
Return ONLY valid JSON:
{
  "is_manuscript": true,
  "language": "string",
  "script": "string",
  "script_name": "string",
  "medium": "palm-leaf|paper|stone|birch-bark|vellum|other",
  "document_type": "string",
  "estimated_century": "string",
  "quality": { "clarity": "string", "contrast": "string", "resolution": "string" },
  "suggestion": "string",
  "confidence_in_script_id": 0.75,
  "distinguishing_features_observed": [],
  "alternative_script_possibilities": []
}`;
    const text = await orFetch(KEYS.gate, MODELS.gate, [imageMsg(img, mimeType, prompt)], 1024, 0.1);
    return parse(text);
  });
}

// ============================================================
// TRANSCRIPTION
// ============================================================

export async function transcribeImage(base64Data: string, mimeType: string) {
  const img = await compressImage(base64Data, 900); // smaller = fewer fetch failures
  return withRetry(async () => {
    const prompt = `You are a paleographer. Transcribe all visible text in this manuscript image.
Mark uncertain characters {?} and reconstructed words [[word]].
Return ONLY valid JSON:
{
  "fullText": "complete transcription with uncertainty markers",
  "words": [
    { "text": "word", "x": 10, "y": 5, "width": 8, "height": 4, "confidence": 0.9 }
  ]
}`;
    const text = await orFetch(KEYS.transcribe, MODELS.fast, [imageMsg(img, mimeType, prompt)], 2500, 0.05);
    return parse(text);
  });
}

// ============================================================
// IMAGE INTELLIGENCE (OCR + word detection)
// ============================================================

export async function extractImageIntelligence(base64Data: string, mimeType: string) {
  const img = await compressImage(base64Data, 1536);
  return withRetry(async () => {
    const prompt = `You are an expert in ancient manuscripts. Perform comprehensive image intelligence extraction.
Return ONLY valid JSON:
{
  "words": [
    { "text": "string", "x": 10, "y": 5, "width": 8, "height": 4, 
      "confidence": 0.9, "language": "Sanskrit", "script": "Devanagari",
      "transliteration": "string", "meaning": "string" }
  ],
  "characters": [
    { "char": "string", "x": 5, "y": 5, "width": 3, "height": 4, "confidence": 0.95 }
  ],
  "objects": [
    { "type": "string", "description": "string", "x": 0, "y": 0, "width": 20, "height": 15, "significance": "string" }
  ],
  "overall_language": "string",
  "script_identification": "string",
  "text_direction": "left-to-right",
  "line_count": 5,
  "word_count": 30,
  "character_count": 150,
  "average_confidence": 0.85,
  "full_text_extraction": "string"
}`;
    const text = await orFetch(KEYS.transcribe, MODELS.ocr, [imageMsg(img, mimeType, prompt)], 3000, 0.05);
    return parse(text);
  });
}

// ============================================================
// NORMAL ANALYSIS
// ============================================================

export async function analyzeManuscriptNormal(
  base64Data: string, mimeType: string,
  onProgress?: (step: string, pct: number) => void
) {
  const img = await compressImage(base64Data, 1536);
  onProgress?.('Identifying script…', 15);

  return withRetry(async () => {
    const prompt = `${ACCURACY_RULES}

You are a senior manuscript scholar. Analyze this manuscript image.
Return ONLY valid JSON matching this structure exactly:
{
  "script_analysis": {
    "script_name": "string", "script_family": "string", "language": "string",
    "writing_direction": "string", "script_confidence": 0.85,
    "dialect_markers": [], "archaic_features": [], "regional_variant": "string",
    "notable_features": "string"
  },
  "dating": {
    "earliest_year": 1500, "latest_year": 1700, "best_estimate": 1600,
    "period_name": "string", "dating_confidence": 0.7,
    "dating_evidence": [], "dating_methodology": "string"
  },
  "provenance": {
    "region": "string", "sub_region": "string", "confidence": 0.65,
    "evidence": [], "possible_institution": "string"
  },
  "transcription": {
    "text": "string", "confidence": 0.8, "uncertain_count": 3,
    "line_count": 5, "alternative_readings": []
  },
  "translation": { "english": "string", "notes": "string" },
  "physical_analysis": {
    "writing_medium": "string", "material": "string",
    "legibility_percent": 80, "damage_types": [], "damage_regions": [],
    "restoration_possible": true, "condition_assessment": "string"
  },
  "scribe_profile": {
    "experience_level": "string", "hand_consistency": "string",
    "notable_habits": [], "multiple_hands": false
  },
  "glossary": [{ "term": "string", "transliteration": "string", "meaning": "string" }],
  "epigraphic_lines": [{ "line_number": 1, "original": "string", "transliteration": "string", "translation": "string", "notes": "string" }],
  "research_flags": [],
  "restoration_confidence": 0.7,
  "conservation_notes": [],
  "overall_scholarly_confidence": 0.75
}`;

    onProgress?.('Analyzing manuscript…', 55);
    const text = await orFetch(KEYS.analysis, MODELS.deep, [imageMsg(img, mimeType, prompt)], 4000, 0.1);
    onProgress?.('Finalizing results…', 90);
    return sanitizeAnalysis(parse(text));
  });
}

// ============================================================
// DEEP ANALYSIS (7-task)
// ============================================================

export async function analyzeManuscriptDeep(
  base64Data: string, mimeType: string,
  onProgress?: (step: string, pct: number) => void
) {
  const p = (msg: string, pct: number) => onProgress?.(msg, pct);
  const img = await compressImage(base64Data, 1920);

  p('Identifying script and language…', 8);

  return withRetry(async () => {
    const prompt = `${ACCURACY_RULES}

You are a senior manuscript scholar with 30 years of expertise.
Perform a COMPLETE 7-task scholarly analysis of this manuscript image.

TASK 1 - Script identification (name specific variant, date range, region)
TASK 2 - Dating (narrow to ±50 years if possible)
TASK 3 - Provenance (region, institution, trade route)
TASK 4 - Complete transcription (mark every uncertain char {?} and reconstruction [[word]])
TASK 5 - Translation (flag archaic vocabulary)
TASK 6 - Physical analysis (material, damage, legibility)
TASK 7 - Research flags (controversies, missing folios, forgery indicators)

Return ONLY valid JSON:
{
  "script_analysis": {
    "script_name": "string", "script_family": "string", "language": "string",
    "writing_direction": "string", "script_confidence": 0.9,
    "dialect_markers": ["string"], "archaic_features": ["string"],
    "regional_variant": "string", "notable_features": "string"
  },
  "dating": {
    "earliest_year": 1400, "latest_year": 1700, "best_estimate": 1550,
    "period_name": "string", "dating_confidence": 0.8,
    "dating_evidence": ["string"], "dating_methodology": "string"
  },
  "provenance": {
    "region": "string", "sub_region": "string", "confidence": 0.75,
    "evidence": ["string"], "possible_institution": "string"
  },
  "transcription": {
    "text": "string", "confidence": 0.85, "uncertain_count": 2,
    "line_count": 6, "alternative_readings": [{"location": "string", "options": ["string"]}]
  },
  "translation": { "english": "string", "notes": "string" },
  "physical_analysis": {
    "writing_medium": "string", "material": "string",
    "legibility_percent": 85, "damage_types": ["string"], "damage_regions": ["string"],
    "restoration_possible": true, "condition_assessment": "string"
  },
  "scribe_profile": {
    "experience_level": "master", "hand_consistency": "high",
    "notable_habits": ["string"], "multiple_hands": false
  },
  "glossary": [{ "term": "string", "transliteration": "string", "meaning": "string" }],
  "epigraphic_lines": [{ "line_number": 1, "original": "string", "transliteration": "string", "translation": "string", "notes": "string" }],
  "research_flags": ["string"],
  "restoration_confidence": 0.8,
  "conservation_notes": ["string"],
  "overall_scholarly_confidence": 0.85
}`;

    p('Running 7-task deep analysis…', 30);
    const text = await orFetch(KEYS.analysis, MODELS.deep, [imageMsg(img, mimeType, prompt)], 8000, 0.1);
    p('Complete', 100);
    return sanitizeAnalysis(parse(text));
  });
}

// ============================================================
// REALTIME TEXT PREDICTIONS
// ============================================================

export async function getRealtimePredictions(text: string): Promise<string[]> {
  if (!text || text.trim().length < 3) return [];
  try {
    const prompt = `You are an ancient manuscript scholar. Given this partial ancient text, suggest 3 plausible completions.
Text so far: "${text.slice(-100)}"
Return ONLY a JSON array of 3 short string completions (do not repeat the input text):
["completion 1", "completion 2", "completion 3"]`;
    const raw = await orFetch(KEYS.analysis, MODELS.predict, [{ role: 'user', content: prompt }], 200, 0.4);
    const cleaned = raw.replace(/```json/g, '').replace(/```/g, '').trim();
    const arr = JSON.parse(cleaned);
    return Array.isArray(arr) ? arr.slice(0, 3) : [];
  } catch {
    return []; // silently fail — predictions are a non-critical feature
  }
}

// ============================================================
// WORD ANALYSIS
// ============================================================

export async function analyzeWord(
  word: string, language?: string, dateRange?: string,
  region?: string, contextText?: string
) {
  return withRetry(async () => {
    const prompt = `You are a philologist specializing in ancient languages.
Analyze this word: "${word}"
Language context: ${language ?? 'unknown'}
Date range: ${dateRange ?? 'unknown'}
Region: ${region ?? 'unknown'}
Context: ${contextText?.substring(0, 200) ?? 'none'}

Return ONLY valid JSON:
{
  "word": "${word}",
  "transliteration": "string",
  "pronunciation_guide": "string",
  "part_of_speech": "string",
  "primary_meaning": "string",
  "contextual_meaning": "string",
  "etymology": { "root_language": "string", "root_word": "string", "root_meaning": "string", "evolution": "string" },
  "related_words": [{ "word": "string", "transliteration": "string", "meaning": "string", "relationship": "string" }],
  "modern_equivalent": { "word": "string", "language": "string", "meaning_shift": "string" },
  "usage_in_period": { "frequency": "string", "register": "string", "typical_context": "string" },
  "script_notes": { "character_components": "string", "common_scribal_variants": [], "confusion_risk": "string" },
  "scholarly_debate": null,
  "cross_references": [{ "source": "string", "entry": "string" }],
  "research_note": "string",
  "confidence": 0.85
}`;
    const text = await orFetch(KEYS.analysis, MODELS.word, [{ role: 'user', content: prompt }], 1500, 0.1);
    return parse(text);
  });
}

// ============================================================
// CHAT SESSION (streaming-compatible)
// ============================================================

export function startChatSession(context?: string, analysis?: any) {
  const systemPrompt = `You are ARCHEOS — the AI of Archeos AI, a world-class manuscript scholar
with 45 years of expertise across India, Ethiopia, Sri Lanka and Southeast Asia.

MANUSCRIPT CONTEXT:
${context ?? 'No manuscript loaded yet.'}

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
- Suggest next research steps after complex answers`;

  const messages: ORMessage[] = [{ role: 'system', content: systemPrompt }];

  return {
    sendMessage: async (userMsg: string) => {
      messages.push({ role: 'user', content: userMsg });
      const raw = await orFetch(KEYS.chat, MODELS.chat, messages, 1500, 0.7);
      messages.push({ role: 'assistant', content: raw });
      return { text: raw };
    },
    sendMessageStream: async function* (opts: { message: string }) {
      // OpenRouter doesn't have streaming in browser easily, simulate with single response
      messages.push({ role: 'user', content: opts.message });
      const raw = await orFetch(KEYS.chat, MODELS.chat, messages, 1500, 0.7);
      messages.push({ role: 'assistant', content: raw });
      yield { text: raw };
    },
  };
}

// ============================================================
// SUGGESTED QUESTIONS
// ============================================================

export function generateSuggestedQuestions(analysis?: any): any[] {
  const script = analysis?.script_analysis?.script_name ?? 'this script';
  const lang = analysis?.script_analysis?.language ?? 'this language';
  return [
    { category: 'Translation', question: `What is the full meaning of the first line in ${lang}?` },
    { category: 'Script',      question: `What are the unique features of ${script}?` },
    { category: 'Dating',      question: 'What evidence supports this date estimate?' },
    { category: 'Provenance',  question: 'Which institution likely preserved this manuscript?' },
    { category: 'Conservation',question: 'What conservation steps are most urgent?' },
    { category: 'History',     question: 'What historical events does this text witness?' },
  ];
}

// ============================================================
// COMPARE MANUSCRIPTS
// ============================================================

export async function compareManuscripts(analysisA: any, analysisB: any) {
  return withRetry(async () => {
    const prompt = `You are a comparative manuscript scholar. Compare these two manuscript analyses:

MANUSCRIPT A: ${JSON.stringify(analysisA?.script_analysis ?? {})}, Date: ${analysisA?.dating?.best_estimate}, Region: ${analysisA?.provenance?.region}
MANUSCRIPT B: ${JSON.stringify(analysisB?.script_analysis ?? {})}, Date: ${analysisB?.dating?.best_estimate}, Region: ${analysisB?.provenance?.region}

Return ONLY valid JSON:
{
  "overall_similarity_score": 60,
  "confidence_in_assessment": 0.75,
  "same_scribe": { "probability": 0.3, "evidence_for": [], "evidence_against": [] },
  "same_workshop": { "probability": 0.45, "evidence": [] },
  "same_document_set": { "probability": 0.2, "evidence": [] },
  "chronological_relationship": { "assessment": "string", "estimated_gap_years": 50, "confidence": 0.6, "reasoning": "string" },
  "script_comparison": { "similarity_score": 65, "shared_letterforms": [], "divergent_letterforms": [], "regional_consistency": true, "period_consistency": true },
  "linguistic_comparison": { "same_dialect": false, "register_match": "string", "loanword_pattern_match": false, "shared_vocabulary": [] },
  "physical_comparison": { "same_material": false, "same_ink_type": false, "similar_condition": false, "notes": "string" },
  "content_comparison": { "related_subject_matter": true, "complementary_content": false, "continuation_possible": false, "shared_topics": [] },
  "provenance_comparison": { "compatible_origins": true, "likely_same_institution": false, "institution_type": "string", "geographic_consistency": true },
  "relationship_summary": "string",
  "publication_note": "string",
  "recommended_next_steps": []
}`;
    const text = await orFetch(KEYS.analysis, MODELS.deep, [{ role: 'user', content: prompt }], 2500, 0.1);
    return parse(text);
  });
}

// ============================================================
// PALEOGRAPHIC DATING
// ============================================================

export async function analyzePaleographicDating(
  features: any[], scriptType: string, region?: string,
  material?: string, notes?: string
) {
  return withRetry(async () => {
    const prompt = `You are a paleographic dating expert. Date this manuscript based on features.
Script: ${scriptType}, Region: ${region ?? 'unknown'}, Material: ${material ?? 'unknown'}
Features: ${JSON.stringify(features)}
Notes: ${notes ?? ''}

Return ONLY valid JSON:
{
  "date_range": { "earliest_year": 1200, "latest_year": 1600, "best_estimate_year": 1400, "confidence": 0.75, "period_name": "string" },
  "publication_date_statement": "string",
  "feature_analysis": [{ "feature": "string", "dating_implication": "string", "earliest_attested": 1100, "latest_attested": 1700, "weight": "strong", "regional_variation": "no" }],
  "early_markers": [], "late_markers": [], "conflicting_evidence": [],
  "comparable_manuscripts": [{ "name": "string", "date": "string", "institution": "string", "similarity": "string" }],
  "material_dating": { "material_consistent_with_date": true, "material_notes": "string", "preservation_implications": "string" },
  "dating_methodology": { "primary_method": "string", "secondary_methods": [], "reliability_assessment": "string", "limitations": "string" },
  "recommended_tests": [{ "test": "string", "priority": "high", "expected_precision": "±50 years", "estimated_cost": "string", "institution": "string" }],
  "scholarly_consensus": "string"
}`;
    const text = await orFetch(KEYS.analysis, MODELS.deep, [{ role: 'user', content: prompt }], 2500, 0.1);
    return parse(text);
  });
}

// ============================================================
// SITE CONTEXT
// ============================================================

export async function analyzeSiteContext(manuscriptAnalysis: any, siteData: any) {
  return withRetry(async () => {
    const prompt = `You are an archaeological manuscript specialist. Integrate site context with manuscript analysis.
Site: ${JSON.stringify(siteData)}
Manuscript: Script=${manuscriptAnalysis?.script_analysis?.script_name}, Date=${manuscriptAnalysis?.dating?.best_estimate}, Region=${manuscriptAnalysis?.provenance?.region}

Return ONLY valid JSON:
{
  "historical_narrative": "string",
  "confidence_overall": 0.75,
  "catalog_entry": { "suggested_catalog_id": "string", "formal_description": "string", "period": "string", "culture": "string" },
  "integrated_dating": { "paleographic_range": "string", "stratigraphic_range": "string", "combined_estimate": "string", "confidence": 0.75, "date_conflict": false, "conflict_explanation": "" },
  "find_spot_significance": { "significance_level": "high", "reasoning": "string", "primary_context": "string", "secondary_context": "string" },
  "site_type_analysis": { "site_type_confirmed": "string", "manuscript_fits_site": true, "function_hypothesis": "string", "storage_hypothesis": "string" },
  "provenance_refinement": { "original_provenance": "string", "refined_provenance": "string", "local_production_probability": 0.7, "imported_probability": 0.3, "trade_route_clues": [] },
  "stratigraphic_notes": { "layer_integrity": "string", "redeposition_risk": "string", "redeposition_explanation": "", "associated_manuscript_count": 0, "collection_hypothesis": "string" },
  "artifact_correlation": { "artifacts_support_manuscript": true, "corroborating_artifacts": [], "contradicting_artifacts": [] },
  "research_priorities": [{ "action": "string", "rationale": "string", "priority": "high" }],
  "site_context_integration": "string"
}`;
    const text = await orFetch(KEYS.analysis, MODELS.deep, [{ role: 'user', content: prompt }], 2500, 0.1);
    return parse(text);
  });
}

// ============================================================
// EXPORT REPORT
// ============================================================

export async function generateExportReport(
  analysis: any, siteContext: any, researcher?: string,
  institution?: string, catalogId?: string
) {
  return withRetry(async () => {
    const prompt = `You are a scholarly publication editor. Generate a formal manuscript report.
Script: ${analysis?.script_analysis?.script_name}, Language: ${analysis?.script_analysis?.language}
Date: ${analysis?.dating?.best_estimate} CE, Region: ${analysis?.provenance?.region}
Researcher: ${researcher ?? 'Anonymous'}, Institution: ${institution ?? 'Unknown'}
Catalog ID: ${catalogId ?? 'ARCH-001'}

Return ONLY valid JSON:
{
  "report_metadata": {
    "title": "string", "subtitle": "string", "catalog_id": "string",
    "report_date": "${new Date().toLocaleDateString('en-GB', { year:'numeric', month:'long', day:'numeric' })}",
    "researcher": "${researcher ?? 'Anonymous Researcher'}",
    "institution": "${institution ?? 'Archeos AI Research'}",
    "report_type": "Scholarly Analysis Report",
    "classification": "Research Grade"
  },
  "abstract": "string",
  "sections": {
    "transcription": { "heading": "1. Transcription", "content": "string", "technical_details": "string", "uncertain_passages": [] },
    "translation": { "heading": "2. Translation", "content": "string", "technical_details": "string", "uncertain_passages": [] },
    "dating": { "heading": "3. Paleographic Dating", "content": "string", "technical_details": "string", "uncertain_passages": [] },
    "conservation": { "heading": "4. Conservation", "content": "string", "technical_details": "string", "immediate_actions": [], "uncertain_passages": [] }
  },
  "conclusions": "string",
  "keywords": ["ancient manuscript", "string", "string"]
}`;
    const text = await orFetch(KEYS.analysis, MODELS.deep, [{ role: 'user', content: prompt }], 2500, 0.2);
    return parse(text);
  });
}

// ============================================================
// PASS-THROUGHS (image enhancement — browser canvas based, no AI needed)
// ============================================================

export async function enhanceImageQuality(base64Data: string, mimeType: string) {
  // Simple contrast enhancement using canvas
  return new Promise<{ enhanced_base64: string; enhancement_applied: string; quality_improvement: number }>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width; canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const d = imageData.data;
      for (let i = 0; i < d.length; i += 4) {
        d[i] = Math.min(255, d[i] * 1.1);
        d[i+1] = Math.min(255, d[i+1] * 1.1);
        d[i+2] = Math.min(255, d[i+2] * 1.1);
      }
      ctx.putImageData(imageData, 0, 0);
      resolve({ enhanced_base64: canvas.toDataURL('image/jpeg', 0.9).split(',')[1], enhancement_applied: 'contrast_boost', quality_improvement: 12 });
    };
    img.onerror = () => resolve({ enhanced_base64: base64Data, enhancement_applied: 'none', quality_improvement: 0 });
    img.src = `data:${mimeType};base64,${base64Data}`;
  });
}

export async function superResolveImage(base64Data: string, mimeType: string) {
  return { upscaled_base64: base64Data, scale_factor: 1, method: 'passthrough' };
}

export async function generateVisualRestoration(base64Data: string, mimeType: string) {
  return { restored_base64: base64Data, restoration_type: 'none', areas_restored: [] };
}

// ============================================================
// REGISTER OFFLINE FALLBACK (no-op — kept for compatibility)
// ============================================================
export function registerOfflineFallback(_fn: () => any) {}
