/**
 * grokService.ts
 * Direct xAI Grok API integration (OpenAI-compatible format)
 * Base URL: https://api.x.ai/v1
 *
 * Models:
 *   grok-3-mini       — fast, smart, text only (cheap)
 *   grok-3            — best reasoning (powerful)
 *   grok-2-vision-1212 — image + text analysis
 */

import OpenAI from 'openai';

// ============================================================
// GROK CLIENT — OpenAI-compatible via xAI endpoint
// ============================================================

const GROK_API_KEY = (import.meta as any).env?.VITE_GROK_API_KEY ?? '';

const grok = new OpenAI({
  apiKey: GROK_API_KEY,
  baseURL: 'https://api.x.ai/v1',
  dangerouslyAllowBrowser: true,
});

// Models
const GROK_MODELS = {
  fast:   'grok-3-mini',          // Fast + cheap — for chat, predictions
  best:   'grok-3',               // Best reasoning — for deep analysis
  vision: 'grok-2-vision-1212',   // Image analysis — backup for Gemini
};

// ============================================================
// CORE CHAT — Ask the Scribe powered by Grok
// ============================================================

export async function grokChat(
  message: string,
  context?: string,
  history: Array<{ role: 'user' | 'assistant'; content: string }> = []
): Promise<string> {
  const systemPrompt = `You are Archeos, an expert ancient manuscript scholar with deep knowledge of:
- Ancient scripts: Brahmi, Devanagari, Tamil, Grantha, Ge'ez, Aramaic, Sanskrit
- Paleography, epigraphy, and manuscript dating
- Archaeological context and historical interpretation
- Vedic, Buddhist, and Tamil literary traditions

${context ? `MANUSCRIPT CONTEXT:\n${context}` : ''}

Always respond in a scholarly yet accessible tone. Cite specific paleographic features when relevant.`;

  const response = await grok.chat.completions.create({
    model: GROK_MODELS.fast,
    messages: [
      { role: 'system', content: systemPrompt },
      ...history,
      { role: 'user', content: message },
    ],
    max_tokens: 1024,
    temperature: 0.7,
  });

  return response.choices[0]?.message?.content ?? 'No response from Grok.';
}

// ============================================================
// TEXT COMPLETION — Grok predicts ancient text continuations
// ============================================================

export async function grokTextCompletion(
  text: string,
  language: string = 'Sanskrit',
  style: string = 'scholarly',
  manuscriptContext?: string
): Promise<Array<{ text: string; confidence: number; style: string; note: string }>> {

  const prompt = `You are a scholar specializing in ${language} ancient texts.
Complete the following ancient text excerpt with 3 scholarly alternatives.

TEXT: "${text}"
LANGUAGE: ${language}
STYLE: ${style}
${manuscriptContext ? `CONTEXT: "${manuscriptContext.slice(0, 200)}"` : ''}

Output ONLY a raw JSON array. No explanation. No markdown. No preamble:
[{"text":"completion here","confidence":0.9,"style":"scholarly","note":"brief note"},{"text":"alt 2","confidence":0.75,"style":"poetic","note":"note"},{"text":"alt 3","confidence":0.6,"style":"narrative","note":"note"}]`;

  // 10 second timeout to prevent hanging
  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(() => reject(new Error('Grok timeout after 10s')), 10000)
  );

  const fetchPromise = grok.chat.completions.create({
    model: GROK_MODELS.fast,
    messages: [
      {
        role: 'system',
        content: 'You are a JSON generator. Output ONLY valid JSON arrays with no other text.',
      },
      { role: 'user', content: prompt },
    ],
    max_tokens: 400,
    temperature: 0.3,
  });

  const response = await Promise.race([fetchPromise, timeoutPromise]);
  const raw = (response as any).choices[0]?.message?.content ?? '';

  console.log('[Grok TextCompletion] Raw response:', raw.substring(0, 200));

  // Robust JSON extractor — finds first [...] block anywhere in response
  const extractJSON = (str: string): any[] | null => {
    // Try direct parse first
    try { const p = JSON.parse(str.trim()); if (Array.isArray(p)) return p; } catch {}
    // Find JSON array in the string (handles thinking model output)
    const match = str.match(/\[[\s\S]*?\]/);
    if (match) {
      try { const p = JSON.parse(match[0]); if (Array.isArray(p)) return p; } catch {}
    }
    // Try extracting individual objects
    const objects = [...str.matchAll(/\{[^{}]+\}/g)].map(m => {
      try { return JSON.parse(m[0]); } catch { return null; }
    }).filter(Boolean);
    return objects.length > 0 ? objects : null;
  };

  const parsed = extractJSON(raw);
  if (parsed && parsed.length > 0) {
    return parsed.map((p: any) => ({
      text: p.text ?? p.completion ?? String(p),
      confidence: typeof p.confidence === 'number' ? p.confidence : 0.75,
      style: p.style ?? style,
      note: p.note ?? p.justification ?? '',
    })).filter(p => p.text && p.text.trim().length > 3);
  }

  // If JSON parsing completely failed, return empty to trigger Gemini fallback
  console.warn('[Grok TextCompletion] Could not parse JSON from response');
  return [];
}

// ============================================================
// IMAGE ANALYSIS — Grok Vision (fallback for Gemini)
// ============================================================

export async function grokAnalyzeImage(
  base64Data: string,
  mimeType: string,
  task: 'transcribe' | 'identify' | 'analyze' = 'analyze'
): Promise<string> {
  const prompts = {
    transcribe: 'Extract all text from this ancient manuscript image. List each word with its approximate position.',
    identify:   'Identify the script, language, approximate date, and region of origin of this manuscript.',
    analyze:    'Provide a scholarly analysis of this ancient manuscript: script type, language, content summary, and historical significance.',
  };

  const response = await grok.chat.completions.create({
    model: GROK_MODELS.vision,
    messages: [
      {
        role: 'user',
        content: [
          {
            type: 'image_url',
            image_url: { url: `data:${mimeType};base64,${base64Data}` },
          },
          { type: 'text', text: prompts[task] },
        ],
      },
    ],
    max_tokens: 2048,
    temperature: 0.1,
  });

  return response.choices[0]?.message?.content ?? '';
}

// ============================================================
// STREAMING CHAT — for "Ask the Scribe" real-time response
// ============================================================

export function startGrokChatSession(context?: string, analysis?: any) {
  const systemContent = `You are Archeos, an expert ancient manuscript scholar.
${context ? `MANUSCRIPT CONTEXT: ${context}` : ''}
${analysis?.detectedLanguage ? `DETECTED LANGUAGE: ${analysis.detectedLanguage}` : ''}
${analysis?.summary ? `MANUSCRIPT SUMMARY: ${analysis.summary}` : ''}

Respond with scholarly depth, citing specific features of ancient scripts when relevant.`;

  const history: Array<{ role: 'user' | 'assistant'; content: string }> = [];

  return {
    sendMessageStream: async function* (msg: { message: string }) {
      history.push({ role: 'user', content: msg.message });

      const stream = await grok.chat.completions.create({
        model: GROK_MODELS.fast,
        messages: [
          { role: 'system', content: systemContent },
          ...history,
        ],
        max_tokens: 1024,
        temperature: 0.7,
        stream: true,
      });

      let fullText = '';
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content ?? '';
        fullText += delta;
        if (delta) yield { text: delta };
      }

      history.push({ role: 'assistant', content: fullText });
    },
  };
}

// ============================================================
// EXPORTS — check if Grok is configured
// ============================================================

export const isGrokConfigured = () => Boolean(GROK_API_KEY);
export { GROK_MODELS };

// ============================================================
// HELPERS
// ============================================================

const withTimeout = <T>(promise: Promise<T>, ms = 15000): Promise<T> =>
  Promise.race([promise, new Promise<never>((_, r) => setTimeout(() => r(new Error(`Grok timeout after ${ms}ms`)), ms))]);

/** Finds and parses the first JSON object or array in a string */
function extractJsonFromText(str: string): any {
  // Direct parse
  try { return JSON.parse(str.trim()); } catch {}
  // Find object
  const objMatch = str.match(/\{[\s\S]*\}/);
  if (objMatch) { try { return JSON.parse(objMatch[0]); } catch {} }
  // Find array
  const arrMatch = str.match(/\[[\s\S]*\]/);
  if (arrMatch) { try { return JSON.parse(arrMatch[0]); } catch {} }
  return null;
}

// ============================================================
// IMAGE INTELLIGENCE — Grok Vision (grok-2-vision-1212)
// ============================================================

export async function grokImageIntelligence(
  base64Data: string,
  mimeType: string
): Promise<any> {
  const prompt = `You are a manuscript imaging expert. Analyze this ancient manuscript image.
Return ONLY a raw JSON object (no markdown, no explanation):
{
  "detectedLanguage": "language name",
  "extractedText": "all visible text",
  "words": [{"text":"word","x":10.0,"y":15.0,"width":8.0,"height":4.0,"confidence":0.85,"language":"lang","is_damaged":false}],
  "characters": [{"char":"c","x":10.0,"y":15.0,"width":3.0,"height":4.0,"confidence":0.9}],
  "detectedObjects": [{"type":"seal","x":5.0,"y":5.0,"description":"royal seal"}],
  "layout": {"columns":1,"lines":5,"writing_direction":"left-to-right","has_ruling_lines":false,"has_margins":true,"has_illustrations":false,"has_seals":false},
  "quality": {"resolution":"medium","clarity":"acceptable","contrast":"good","artifacts":[]},
  "imageQualityAssessment": {"overall_score":70,"legibility":65,"recommended_enhancement":"contrast"}
}`;

  const response = await withTimeout(grok.chat.completions.create({
    model: GROK_MODELS.vision,
    messages: [{
      role: 'user',
      content: [
        { type: 'image_url', image_url: { url: `data:${mimeType};base64,${base64Data}` } },
        { type: 'text', text: prompt },
      ],
    }],
    max_tokens: 2000,
    temperature: 0.1,
  }));

  const raw = (response as any).choices[0]?.message?.content ?? '';
  console.log('[Grok ImageIntelligence] Raw:', raw.substring(0, 300));
  const parsed = extractJsonFromText(raw);

  if (!parsed) throw new Error('Grok vision returned unparseable response');

  // Ensure safe defaults
  return {
    detectedLanguage: parsed.detectedLanguage ?? 'Unknown',
    extractedText: parsed.extractedText ?? '',
    words: Array.isArray(parsed.words) ? parsed.words : [],
    characters: Array.isArray(parsed.characters) ? parsed.characters : [],
    detectedObjects: Array.isArray(parsed.detectedObjects) ? parsed.detectedObjects : [],
    layout: parsed.layout ?? { columns: 1, lines: 0, writing_direction: 'left-to-right', has_ruling_lines: false, has_margins: false, has_illustrations: false, has_seals: false },
    quality: parsed.quality ?? { resolution: 'medium', clarity: 'acceptable', contrast: 'good', artifacts: [] },
    imageQualityAssessment: parsed.imageQualityAssessment ?? { overall_score: 60, legibility: 55, recommended_enhancement: 'none' },
  };
}

// ============================================================
// COMPARE MANUSCRIPTS — Grok 3 (text-only, deep reasoning)
// ============================================================

export async function grokCompareManuscripts(
  analysisA: any,
  analysisB: any
): Promise<any> {
  const prompt = `You are a world-class manuscript comparison expert.
Compare these two manuscripts and return ONLY a raw JSON object (no markdown):

MANUSCRIPT A: Script=${analysisA.script_analysis?.script_name}, Language=${analysisA.script_analysis?.language}, Date=${analysisA.dating?.best_estimate}, Region=${analysisA.provenance?.region}
Text A: "${(analysisA.transcription?.text ?? '').substring(0, 400)}"

MANUSCRIPT B: Script=${analysisB.script_analysis?.script_name}, Language=${analysisB.script_analysis?.language}, Date=${analysisB.dating?.best_estimate}, Region=${analysisB.provenance?.region}
Text B: "${(analysisB.transcription?.text ?? '').substring(0, 400)}"

{
  "overall_similarity_score": 45,
  "confidence_in_assessment": 0.75,
  "relationship_summary": "one-sentence summary",
  "publication_note": "formal scholarly statement",
  "same_scribe": {"probability": 0.3, "evidence_for": ["shared letterform"], "evidence_against": ["different region"]},
  "same_workshop": {"probability": 0.4, "evidence": ["similar ruling pattern"]},
  "same_document_set": {"probability": 0.2, "evidence": []},
  "chronological_relationship": {"assessment": "A predecessor to B", "estimated_gap_years": 50, "confidence": 0.6, "reasoning": "dating evidence"},
  "script_comparison": {"similarity_score": 60, "regional_consistency": true, "period_consistency": true, "shared_letterforms": [], "divergent_letterforms": []},
  "linguistic_comparison": {"same_dialect": false, "register_match": "medium", "loanword_pattern_match": false, "shared_vocabulary": []},
  "physical_comparison": {"same_material": false, "same_ink_type": false, "similar_condition": false, "notes": "comparison note"},
  "content_comparison": {"related_subject_matter": false, "complementary_content": false, "continuation_possible": false, "shared_topics": []},
  "provenance_comparison": {"compatible_origins": false, "likely_same_institution": false, "institution_type": "monastery", "geographic_consistency": true},
  "recommended_next_steps": ["Carbon dating", "Ink analysis"]
}`;

  const response = await withTimeout(grok.chat.completions.create({
    model: GROK_MODELS.best,
    messages: [
      { role: 'system', content: 'Output ONLY valid JSON objects. No markdown, no explanation.' },
      { role: 'user', content: prompt },
    ],
    max_tokens: 1500,
    temperature: 0.15,
  }));

  const raw = (response as any).choices[0]?.message?.content ?? '';
  console.log('[Grok Compare] Raw:', raw.substring(0, 200));
  const parsed = extractJsonFromText(raw);
  if (!parsed) throw new Error('Grok compare returned unparseable response');
  return parsed;
}

// ============================================================
// SITE CONTEXT ANALYSIS — Grok 3 (text-only, deep reasoning)
// ============================================================

export async function grokAnalyzeSiteContext(
  manuscriptAnalysis: any,
  siteData: any
): Promise<any> {
  const prompt = `You are an archaeological manuscript expert. Integrate site data with paleographic analysis.
Return ONLY a raw JSON object (no markdown):

MANUSCRIPT: Script=${manuscriptAnalysis.script_analysis?.script_name}, Language=${manuscriptAnalysis.script_analysis?.language}, Date=${manuscriptAnalysis.dating?.best_estimate}
SITE: Name="${siteData.siteName}", Type="${siteData.siteType}", Country="${siteData.country}", Layer="${siteData.stratLayer}", Layer Date="${siteData.layerDate}"
Artifacts: ${(siteData.artifacts ?? []).join(', ')}
Field Notes: "${siteData.fieldNotes}"

{
  "historical_narrative": "detailed integration narrative",
  "confidence_overall": 0.75,
  "catalog_entry": {"suggested_catalog_id": "MS-2024-001", "formal_description": "description", "period": "period name", "culture": "culture name"},
  "integrated_dating": {"paleographic_range": "800-1000 CE", "stratigraphic_range": "900-1100 CE", "combined_estimate": "850-1000 CE", "confidence": 0.7, "date_conflict": false, "conflict_explanation": ""},
  "find_spot_significance": {"significance_level": "high", "reasoning": "reason", "primary_context": "context", "secondary_context": "secondary"},
  "site_type_analysis": {"site_type_confirmed": "monastery", "manuscript_fits_site": true, "function_hypothesis": "liturgical use", "storage_hypothesis": "stored in library"},
  "provenance_refinement": {"original_provenance": "India", "refined_provenance": "South India", "local_production_probability": 0.7, "imported_probability": 0.3, "trade_route_clues": []},
  "stratigraphic_notes": {"layer_integrity": "intact", "redeposition_risk": "low", "redeposition_explanation": "", "associated_manuscript_count": 3, "collection_hypothesis": "monastic archive"},
  "associated_artifacts": [],
  "recommended_publications": [],
  "conservation_priority": "medium"
}`;

  const response = await withTimeout(grok.chat.completions.create({
    model: GROK_MODELS.best,
    messages: [
      { role: 'system', content: 'Output ONLY valid JSON objects. No markdown, no explanation.' },
      { role: 'user', content: prompt },
    ],
    max_tokens: 1500,
    temperature: 0.15,
  }));

  const raw = (response as any).choices[0]?.message?.content ?? '';
  console.log('[Grok SiteContext] Raw:', raw.substring(0, 200));
  const parsed = extractJsonFromText(raw);
  if (!parsed) throw new Error('Grok site context returned unparseable response');
  return parsed;
}
