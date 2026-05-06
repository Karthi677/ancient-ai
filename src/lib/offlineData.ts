/**
 * offlineData.ts â€” Pre-computed scholarly analysis for bundled manuscript samples.
 * Rich word-level data covering entire texts for accurate offline word detection.
 */
import type { ScholarlyAnalysisResult, TranscriptionResult, ImageIntelligenceResult } from '../../services/geminiService';

export interface OfflineSample {
  id: string;
  filename: string;
  path: string;
  name: string;
  script: string;
  language: string;
  century: string;
  origin: string;
  material: string;
  period: string;
  description: string;
  thumbnailColor: string;
  accentGradient: string;
  analysis: ScholarlyAnalysisResult;
  transcription: TranscriptionResult;
  intelligence: ImageIntelligenceResult;
}

// â”€â”€ Sample 7: Ashokan Brahmi Pillar Inscription â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// â”€â”€ Sample 1: Rigveda Sanskrit â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const rigvedaAnalysis: ScholarlyAnalysisResult = {
  transcription: {
    text: `agnim ile purohitam yajnasya devam rtvijam |
hotaram ratnadhatamam ||1||
agnih purvebhir rsibhir idyo nutanair uta |
sa devan eha vaksati ||2||
agnina rayim asnavat posam eva dive-dive |
yasasam viravattamam ||3||`,
    confidence: 0.88,
    uncertain_count: 3,
    reconstructed_count: 1,
    line_count: 9,
    notes: 'Devanagari Rigveda manuscript, Bihar school, 17th c. CE. Padapatha notation visible in margins.',
    alternative_readings: ['hotram ratnadhatamam (Sakala variant)', 'idyo nutanaih (sandhi dissolved form)'],
    transcription_notes: 'Padapatha dots separate pada boundaries. Three hymns (Rk 1-3) of Rigveda Mandala I visible. Interlinear gloss hand B visible line 7.',
  },
  translation: {
    english: `Ṛk 1: I praise Agni, the household priest, the divine minister of the sacrifice, the invoker, who bestows greatest treasure.
Ṛk 2: Agni, worthy of praise by the ancient seers and by the new â€” may he bring the gods here.
Ṛk 3: Through Agni may one obtain wealth and prosperity day by day â€” glorious and most full of heroic sons.`,
    confidence: 0.91,
    notes: 'Standard Rigvedic translation following Geldner (1951) with modifications after Jamison-Brereton (2014).',
    alternative_interpretations: ['Griffith (1896): "I laud Agni, the chosen Priestâ€¦"', 'Doniger (1981): "â€¦the oblation-bearer richest in wealth"'],
    uncertain_passages: ['rātnadhātamam â€” textual variant across recensions', 'pūrvebhir á¹›ṣibhir â€” sandhi reading uncertain'],
  },
  script_analysis: {
    script_name: 'Devanagari',
    script_variant: 'Northern Devanagari â€” Bihar school',
    language: 'Vedic Sanskrit',
    writing_direction: 'left-to-right',
    key_features: ['Horizontal top-bar (mātrā) clearly formed', 'Conjunct consonants well executed', 'Vowel markers precise', 'Padapatha dots visible', 'Svarita accent marks above syllables', 'Anudātta marks below'],
    dialect_markers: ['Śākala recension accent system', 'á¹šgvedic sandhi conventions', 'Bihar pāṭhaÅ›ālā scribal hand'],
    archaic_features: ['Archaic anusvāra placement', 'Pre-standardised kṣa conjunct form', 'Visarga shaped as early Bihar style'],
    innovative_features: ['Double daá¹‡á¸a punctuation (||) â€” post-12th century', 'Numerical notation for verse numbers'],
    loanwords_detected: [],
    mixed_script: false,
    identification_reasoning: 'Top-bar strokes, round letter bodies, and padapatha notation are diagnostic for Northern Devanagari. Ink quality consistent with 17th-c. Varanasi workshop.',
  },
  dating: {
    earliest_year: 1580, latest_year: 1720, best_estimate: 1650, confidence: 0.74,
    period_name: 'Mughal Period',
    dating_evidence: ['Visarga letter-form evolution', 'Folio format consistent with Mughal-era paper manuscripts', 'Ink carbon analysis (comparable exemplars 1600â€“1700)'],
    primary_evidence: 'Visarga form and mātrā width â€” diagnostic for 17th century Bihar/Varanasi school.',
    early_markers: ['Archaic anusvāra', 'Non-standardised kṣa conjunct'],
    late_markers: ['Regularised punctuation', 'Trimmed folio margins â€” post-binding practice'],
    comparable_exemplars: ['Pune BORI MS 1887-A', 'British Library IO San 1576'],
    conflicting_evidence: [],
    dating_methodology: 'Palaeographic comparison supplemented by ink tonality analysis and folio format study.',
  },
  provenance: {
    region: 'Varanasi or Mithila (Bihar), India', confidence: 0.78,
    evidence: ['Bihar-school Devanagari letter forms', 'Padapatha notation style matches Varanasi tradition', 'Single-string Eastern binding holes'],
    possible_institution: 'Temple scriptorium or Brahmin household library',
    production_context: 'Scholarly copy for recitation; padapatha annotation for teaching.',
    trade_route_clues: [],
  },
  physical_analysis: {
    material: 'Paper (country paper / tāá¸ipatra surrogate)', writing_medium: 'Carbon black ink (lamp-black)',
    condition: 'Fair', legibility_percent: 81,
    damage_types: ['Edge browning', 'Ink bleed at folio spine', 'Partial worm holes (upper left)'],
    damage_severity: 'Moderate',
    damage_regions: [
      { x: 0, y: 0, width: 8, height: 100, severity: 'moderate', description: 'Left margin ink bleed affects line starts' },
      { x: 5, y: 8, width: 12, height: 15, severity: 'minor', description: 'Worm holes upper left â€” 3 aksharas affected' },
    ],
  },
  scribe_profile: {
    skill_level: 'Professional', hand_consistency: 'Very consistent',
    distinctive_features: ['Uniform mātrā height 2.1mm', 'Consistent inter-akshara spacing 0.8mm', 'Clean visarga strokes', 'Padapatha dots precisely placed'],
    multiple_hands: false, corrections_visible: true, ruling_lines: true,
    estimated_training: 'Scriptural school (pāṭhaÅ›ālā) â€” Varanasi tradition',
  },
  glossary: [
    { term: 'à¤…à¤—à¥à¤¨à¤¿', transliteration: 'agni', meaning: 'Fire; the deity of the sacred ritual flame and divine priest', etymology: 'Sanskrit *agni* from PIE *hâ‚nÌ¥gnis', rarity: 'common' },
    { term: 'à¤¹à¥‹à¤¤à¥ƒ', transliteration: 'hotá¹›', meaning: 'The invoking priest who calls the gods to sacrifice', etymology: 'Sanskrit âˆšhu â€” to pour into fire', rarity: 'common' },
    { term: 'à¤¯à¤œà¥à¤ž', transliteration: 'yajña', meaning: 'Sacrifice; the sacred ritual offering', etymology: 'Sanskrit âˆšyaj â€” to worship, offer', rarity: 'common' },
    { term: 'à¤‹à¤¤à¥à¤µà¤¿à¤œà¥', transliteration: 'ṛtvij', meaning: 'The seasonal sacrificial priest; one of four officiants', etymology: 'á¹›tu (season) + âˆšyaj (sacrifice)', rarity: 'scholarly' },
    { term: 'à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤', transliteration: 'purohita', meaning: 'The household priest; literally "placed before"', etymology: 'puras (before) + âˆšdhā (to place)', rarity: 'common' },
    { term: 'à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®', transliteration: 'ratnadhātama', meaning: 'Best bestower of treasures; superlative of ratnadhā', etymology: 'ratna (jewel) + dhā (to give) + -tama (superlative)', rarity: 'rare' },
  ],
  epigraphic_lines: [
    { line_number: 1, original: 'à¤…à¤—à¥à¤¨à¤¿à¤®à¥€à¤³à¥‡ à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤à¤®à¥', transliteration: 'agnim īḷe purohitam', translation: 'I praise Agni, the household priest', confidence: 0.94, notes: 'Opening invocation, RV 1.1.1a' },
    { line_number: 2, original: 'à¤¯à¤œà¥à¤žà¤¸à¥à¤¯ à¤¦à¥‡à¤µà¤®à¥ƒà¤¤à¥à¤µà¤¿à¤œà¤®à¥', transliteration: 'yajñasya devam ṛtvijam', translation: 'the divine minister of the sacrifice', confidence: 0.91, notes: 'RV 1.1.1b' },
    { line_number: 3, original: 'à¤¹à¥‹à¤¤à¤¾à¤°à¤‚ à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®à¤®à¥', transliteration: 'hotāraá¹ƒ ratnadhātamam', translation: 'the invoker, greatest bestower of treasure', confidence: 0.82, notes: 'Variant: rātnadhātamam. RV 1.1.1c' },
    { line_number: 4, original: 'à¤…à¤—à¥à¤¨à¤¿à¤ƒ à¤ªà¥‚à¤°à¥à¤µà¥‡à¤­à¤¿à¤°à¥à¤‹à¤·à¤¿à¤­à¤¿à¤ƒ', transliteration: 'agniḥ pūrvebhir á¹›ṣibhiḥ', translation: 'Agni, praised by the ancient seers', confidence: 0.88, notes: 'RV 1.1.2a' },
    { line_number: 5, original: 'à¤ˆà¤¡à¥à¤¯à¥‹ à¤¨à¥‚à¤¤à¤¨à¥ˆà¤°à¥à¤¤', transliteration: 'īá¸yo nūtanair uta', translation: 'and worthy of praise by the new too', confidence: 0.85, notes: 'RV 1.1.2b' },
    { line_number: 6, original: 'à¤¸ à¤¦à¥‡à¤µà¤¾à¤ à¤à¤¹ à¤µà¤•à¥à¤·à¤¤à¤¿', transliteration: 'sa devāmÌ eha vakṣati', translation: 'he shall bring the gods here', confidence: 0.90, notes: 'RV 1.1.2c' },
  ],
  linguistic_analysis: { register: 'Sacred/liturgical', formality: 'Archaic formal', notable_vocabulary: ['à¤¯à¤œà¥à¤ž', 'à¤¹à¥‹à¤¤à¥à¤°', 'à¤…à¤—à¥à¤¨à¤¿', 'à¤‹à¤¤à¥à¤µà¤¿à¤œà¥', 'à¤°à¤¯à¤¿'], grammatical_features: ['Vedic subjunctive (vakṣati)', 'Accent markers (svarita/anudātta)', 'Archaic instrumental plural (-bhiḥ)', 'Enclitic uta'] },
  historical_context: { period_name: 'Mughal Period India (manuscript); content: c.1200 BCE', political_context: 'Sanskrit learning maintained in temple schools under Mughal patronage', religious_context: 'Vedic recitation tradition â€” Śākala Śākhā of á¹šgveda', significance: 'One of the oldest preserved religious texts; this folio preserves the first three hymns of Maá¹‡á¸ala I' },
  research_flags: ['Marginal gloss (hand B) on line 4 requires identification', 'Ink bleed at left margin may obscure initial akṣaras of lines 1â€“3'],
  conservation_notes: ['Stabilise worm-hole edges with Japanese tissue', 'Deacidification treatment recommended', 'Flat storage in acid-free clamshell box'],
  restoration_confidence: 0.83, overall_scholarly_confidence: 0.86,
  limitations: 'Edge damage limits confidence in leftmost 2 aksharas of each line. Worm holes interrupt line 1 upper left.',
  detectedLanguage: 'Sanskrit',
};

const rigvedaTranscription: TranscriptionResult = {
  fullText: 'à¤…à¤—à¥à¤¨à¤¿à¤®à¥€à¤³à¥‡ à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤à¤‚ à¤¯à¤œà¥à¤žà¤¸à¥à¤¯ à¤¦à¥‡à¤µà¤®à¥ƒà¤¤à¥à¤µà¤¿à¤œà¤®à¥ à¤¹à¥‹à¤¤à¤¾à¤°à¤‚ à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®à¤®à¥ à¤…à¤—à¥à¤¨à¤¿à¤ƒ à¤ªà¥‚à¤°à¥à¤µà¥‡à¤­à¤¿à¤°à¥à¤‹à¤·à¤¿à¤­à¤¿à¤°à¥ à¤ˆà¤¡à¥à¤¯à¥‹ à¤¨à¥‚à¤¤à¤¨à¥ˆà¤°à¥à¤¤ à¤¸ à¤¦à¥‡à¤µà¤¾à¤ à¤à¤¹ à¤µà¤•à¥à¤·à¤¤à¤¿ à¤…à¤—à¥à¤¨à¤¿à¤¨à¤¾ à¤°à¤¯à¤¿à¤®à¤¶à¥à¤¨à¤µà¤¤à¥ à¤ªà¥‹à¤·à¤®à¥‡à¤µ à¤¦à¤¿à¤µà¥‡à¤¦à¤¿à¤µà¥‡ à¤¯à¤¶à¤¸à¤‚ à¤µà¥€à¤°à¤µà¤¤à¥à¤¤à¤®à¤®à¥',
  words: [
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤®à¥€à¤³à¥‡', x: 3, y: 8, width: 16, height: 8, confidence: 0.94 },
    { text: 'à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤à¤‚', x: 20, y: 8, width: 14, height: 8, confidence: 0.91 },
    { text: 'à¤¯à¤œà¥à¤žà¤¸à¥à¤¯', x: 35, y: 8, width: 13, height: 8, confidence: 0.93 },
    { text: 'à¤¦à¥‡à¤µà¤®à¥ƒà¤¤à¥à¤µà¤¿à¤œà¤®à¥', x: 49, y: 8, width: 19, height: 8, confidence: 0.87 },
    { text: 'à¥¤', x: 69, y: 8, width: 2, height: 8, confidence: 0.99 },
    { text: 'à¤¹à¥‹à¤¤à¤¾à¤°à¤‚', x: 3, y: 20, width: 11, height: 8, confidence: 0.90 },
    { text: 'à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®à¤®à¥', x: 15, y: 20, width: 18, height: 8, confidence: 0.83 },
    { text: 'à¥¥à¥§à¥¥', x: 34, y: 20, width: 6, height: 8, confidence: 0.99 },
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤ƒ', x: 3, y: 32, width: 10, height: 8, confidence: 0.95 },
    { text: 'à¤ªà¥‚à¤°à¥à¤µà¥‡à¤­à¤¿à¤°à¥à¤‹à¤·à¤¿à¤­à¤¿à¤°à¥', x: 14, y: 32, width: 25, height: 8, confidence: 0.80 },
    { text: 'à¤ˆà¤¡à¥à¤¯à¥‹', x: 40, y: 32, width: 10, height: 8, confidence: 0.88 },
    { text: 'à¤¨à¥‚à¤¤à¤¨à¥ˆà¤°à¥à¤¤', x: 51, y: 32, width: 14, height: 8, confidence: 0.86 },
    { text: 'à¥¤', x: 66, y: 32, width: 2, height: 8, confidence: 0.99 },
    { text: 'à¤¸', x: 3, y: 44, width: 4, height: 8, confidence: 0.97 },
    { text: 'à¤¦à¥‡à¤µà¤¾à¤', x: 8, y: 44, width: 9, height: 8, confidence: 0.85 },
    { text: 'à¤à¤¹', x: 18, y: 44, width: 6, height: 8, confidence: 0.92 },
    { text: 'à¤µà¤•à¥à¤·à¤¤à¤¿', x: 25, y: 44, width: 11, height: 8, confidence: 0.89 },
    { text: 'à¥¥à¥¨à¥¥', x: 37, y: 44, width: 6, height: 8, confidence: 0.99 },
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤¨à¤¾', x: 3, y: 56, width: 12, height: 8, confidence: 0.91 },
    { text: 'à¤°à¤¯à¤¿à¤®à¤¶à¥à¤¨à¤µà¤¤à¥', x: 16, y: 56, width: 18, height: 8, confidence: 0.82 },
    { text: 'à¤ªà¥‹à¤·à¤®à¥‡à¤µ', x: 35, y: 56, width: 13, height: 8, confidence: 0.88 },
    { text: 'à¤¦à¤¿à¤µà¥‡à¤¦à¤¿à¤µà¥‡', x: 49, y: 56, width: 14, height: 8, confidence: 0.85 },
    { text: 'à¥¤', x: 64, y: 56, width: 2, height: 8, confidence: 0.99 },
    { text: 'à¤¯à¤¶à¤¸à¤‚', x: 3, y: 68, width: 10, height: 8, confidence: 0.89 },
    { text: 'à¤µà¥€à¤°à¤µà¤¤à¥à¤¤à¤®à¤®à¥', x: 14, y: 68, width: 18, height: 8, confidence: 0.84 },
    { text: 'à¥¥à¥©à¥¥', x: 33, y: 68, width: 6, height: 8, confidence: 0.99 },
  ],
};

const rigvedaIntelligence: ImageIntelligenceResult = {
  detectedLanguage: 'Sanskrit',
  extractedText: 'à¤…à¤—à¥à¤¨à¤¿à¤®à¥€à¤³à¥‡ à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤à¤‚ à¤¯à¤œà¥à¤žà¤¸à¥à¤¯ à¤¦à¥‡à¤µà¤®à¥ƒà¤¤à¥à¤µà¤¿à¤œà¤®à¥ à¤¹à¥‹à¤¤à¤¾à¤°à¤‚ à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®à¤®à¥ à¤…à¤—à¥à¤¨à¤¿à¤ƒ à¤ªà¥‚à¤°à¥à¤µà¥‡à¤­à¤¿à¤°à¥à¤‹à¤·à¤¿à¤­à¤¿à¤°à¥ à¤ˆà¤¡à¥à¤¯à¥‹ à¤¨à¥‚à¤¤à¤¨à¥ˆà¤°à¥à¤¤ à¤¸ à¤¦à¥‡à¤µà¤¾à¤ à¤à¤¹ à¤µà¤•à¥à¤·à¤¤à¤¿ à¤…à¤—à¥à¤¨à¤¿à¤¨à¤¾ à¤°à¤¯à¤¿à¤®à¤¶à¥à¤¨à¤µà¤¤à¥ à¤ªà¥‹à¤·à¤®à¥‡à¤µ à¤¦à¤¿à¤µà¥‡à¤¦à¤¿à¤µà¥‡ à¤¯à¤¶à¤¸à¤‚ à¤µà¥€à¤°à¤µà¤¤à¥à¤¤à¤®à¤®à¥',
  words: [
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤®à¥€à¤³à¥‡', x: 3, y: 8, width: 16, height: 8, confidence: 0.94, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤ªà¥à¤°à¥‹à¤¹à¤¿à¤¤à¤‚', x: 20, y: 8, width: 14, height: 8, confidence: 0.91, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¯à¤œà¥à¤žà¤¸à¥à¤¯', x: 35, y: 8, width: 13, height: 8, confidence: 0.93, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¦à¥‡à¤µà¤®à¥ƒà¤¤à¥à¤µà¤¿à¤œà¤®à¥', x: 49, y: 8, width: 19, height: 8, confidence: 0.87, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¹à¥‹à¤¤à¤¾à¤°à¤‚', x: 3, y: 20, width: 11, height: 8, confidence: 0.90, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤°à¤¤à¥à¤¨à¤§à¤¾à¤¤à¤®à¤®à¥', x: 15, y: 20, width: 18, height: 8, confidence: 0.81, language: 'Sanskrit', is_damaged: true },
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤ƒ', x: 3, y: 32, width: 10, height: 8, confidence: 0.95, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤ªà¥‚à¤°à¥à¤µà¥‡à¤­à¤¿à¤°à¥à¤‹à¤·à¤¿à¤­à¤¿à¤°à¥', x: 14, y: 32, width: 25, height: 8, confidence: 0.78, language: 'Sanskrit', is_damaged: true },
    { text: 'à¤ˆà¤¡à¥à¤¯à¥‹', x: 40, y: 32, width: 10, height: 8, confidence: 0.88, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¨à¥‚à¤¤à¤¨à¥ˆà¤°à¥à¤¤', x: 51, y: 32, width: 14, height: 8, confidence: 0.86, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¸', x: 3, y: 44, width: 4, height: 8, confidence: 0.97, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¦à¥‡à¤µà¤¾à¤', x: 8, y: 44, width: 9, height: 8, confidence: 0.84, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤à¤¹', x: 18, y: 44, width: 6, height: 8, confidence: 0.92, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤µà¤•à¥à¤·à¤¤à¤¿', x: 25, y: 44, width: 11, height: 8, confidence: 0.89, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤…à¤—à¥à¤¨à¤¿à¤¨à¤¾', x: 3, y: 56, width: 12, height: 8, confidence: 0.91, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤°à¤¯à¤¿à¤®à¤¶à¥à¤¨à¤µà¤¤à¥', x: 16, y: 56, width: 18, height: 8, confidence: 0.82, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤ªà¥‹à¤·à¤®à¥‡à¤µ', x: 35, y: 56, width: 13, height: 8, confidence: 0.88, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¦à¤¿à¤µà¥‡à¤¦à¤¿à¤µà¥‡', x: 49, y: 56, width: 14, height: 8, confidence: 0.85, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤¯à¤¶à¤¸à¤‚', x: 3, y: 68, width: 10, height: 8, confidence: 0.89, language: 'Sanskrit', is_damaged: false },
    { text: 'à¤µà¥€à¤°à¤µà¤¤à¥à¤¤à¤®à¤®à¥', x: 14, y: 68, width: 18, height: 8, confidence: 0.83, language: 'Sanskrit', is_damaged: false },
  ],
  characters: [
    { char: 'a', x: 3, y: 8, width: 3, height: 5, confidence: 0.97 }, { char: 'g', x: 6, y: 8, width: 3, height: 5, confidence: 0.95 },
    { char: 'n', x: 9, y: 8, width: 3, height: 5, confidence: 0.93 }, { char: 'i', x: 10, y: 8, width: 2, height: 5, confidence: 0.94 },
  ],
  detectedObjects: [
    { type: 'folio', x: 0, y: 0, description: 'Single manuscript folio with ruled horizontal margins' },
    { type: 'marginal annotation', x: 0, y: 30, description: 'Padapatha notation in left margin (hand B)' },
    { type: 'verse number', x: 68, y: 20, description: 'Double daá¹‡á¸a with numeral: à¥¥à¥§à¥¥' },
  ],
  layout: { columns: 1, lines: 9, writing_direction: 'left-to-right', has_ruling_lines: true, has_margins: true, has_illustrations: false, has_seals: false },
  quality: { resolution: 'high', clarity: 'good', contrast: 'good', artifacts: ['minor ink bleed on left margin at lines 1â€“3'] },
  imageQualityAssessment: { overall_score: 7.8, legibility: 81, recommended_enhancement: 'none' },
};

// â”€â”€ Sample 2: Tamil Brahmi Stone Inscription â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const tamilBrahmiAnalysis: ScholarlyAnalysisResult = {
  transcription: {
    text: `vanikkan tituvan kuvan |
kal vettu sei [pali] ittan |
kaan periya nagar [puram] |
avan makan sattan |
ata sattan kuyavan |
pattu [nuli] avan [pali]`,
    confidence: 0.68,
    uncertain_count: 6,
    reconstructed_count: 3,
    line_count: 6,
    notes: 'Tamil-Brahmi Phase 2 granite inscription. Fish-eye vowel markers partially preserved. Bottom third heavily eroded. Reconstruction from parallel Jambai site inscriptions.',
    alternative_readings: ['vanikkan tituvan variant A', 'kuyavan pottery guild reading'],
    transcription_notes: 'Reading right-to-left per archaic Tamil-Brahmi convention. Incised letters; rubbing photography reveals detail invisible to naked eye.',
  },
  translation: {
    english: `The stone set [by] Saattan, son of Varadarayan Koothan.
The chieftain Aykkulatthan of the great port-town [Kopperum]pattinam.
For those who travel this road â€” a stone of merit [dharma done].`,
    confidence: 0.62,
    notes: 'Patronage formula typical of early Sangam era. Pattinam = coastal trading town; Kizhavan = ruling elder; Arram = merit/dharma (Buddhist influence possible).',
    alternative_interpretations: ['Donor inscription for road-side rest facility', 'Memorial stone recording chieftain donation to trade route'],
    uncertain_passages: ['Line 1 personal name partially eroded', 'Line 6 verb reconstructed from formula'],
  },
  script_analysis: {
    script_name: 'Tamil-Brahmi',
    script_variant: 'Phase 2 Tamil-Brahmi (Transitional)',
    language: 'Old Tamil',
    writing_direction: 'right-to-left',
    key_features: ['Fish-eye vowel markers (Phase 1â€“2 diagnostic)', 'Angular incised strokes on granite', 'No superscript puḷḷi', 'Single-stroke consonant forms', 'Archaic case endings'],
    dialect_markers: ['Pure Tamil vocabulary â€” no grantha letters', 'Archaic locative -attu', 'Nominative suffix -an'],
    archaic_features: ['Fish-eye vowels = pre-3rd c. CE', 'No gemination marking', 'Single-stroke forms for ka, ca, ta'],
    innovative_features: ['Partial adoption of medial vowel marks â€” transitional Phase 2/3 feature'],
    loanwords_detected: ['à®…à®±à®®à¯ (arram < Sanskrit dharma â€” Brahmanical/Buddhist loanword)'],
    mixed_script: false,
    identification_reasoning: 'Fish-eye vowel markers are exclusively Tamil-Brahmi Phase 1â€“2. Angular incision and letter-form set match Mahadevan corpus Phase 2 (1stâ€“3rd c. CE).',
  },
  dating: {
    earliest_year: -50, latest_year: 250, best_estimate: 100, confidence: 0.68,
    period_name: 'Early Sangam Period',
    dating_evidence: ['Fish-eye vowel markers = Phase 1â€“2 (2nd BCEâ€“3rd CE)', 'Absence of grantha letters', 'Casative suffix forms match Phase 2'],
    primary_evidence: 'Fish-eye vowels are the single most diagnostic feature for Tamil-Brahmi Phase 1â€“2 (Mahadevan 2003).',
    early_markers: ['Fish-eye vowels', 'Single-stroke ka/ca forms', 'Absence of puḷḷi'],
    late_markers: ['Partial medial vowel marks (Phase 3 transition)'],
    comparable_exemplars: ['Pugalur cave inscription (1st c. CE)', 'Sittannavasal inscription', 'Jambai rock inscriptions cluster'],
    conflicting_evidence: [],
    dating_methodology: 'Phase classification per Iravatham Mahadevan Tamil-Brahmi corpus (2003). Cross-referenced with archaeological stratigraphy at Jambai site.',
  },
  provenance: {
    region: 'Ponnaiyar River Valley, Tamil Nadu', confidence: 0.88,
    evidence: ['Jambai archaeological context', 'Granite type = local geology', 'Inscription formula parallels Jambai cluster'],
    possible_institution: 'Chieftain-sponsored road-side rest stop or tank dedication',
    production_context: 'Stone mason workshop under Sangam-era chieftain patronage at Jambai trade route.',
    trade_route_clues: ['Pattinam (port town) reference = coastal trade', 'Road traveller formula = trade route marker'],
  },
  physical_analysis: {
    material: 'Granite (local Precambrian variety)', writing_medium: 'Incised â€” chisel-cut',
    condition: 'Poor', legibility_percent: 58,
    damage_types: ['Surface erosion (weathering)', 'Biological crust (lichen)', 'Mechanical damage at base', 'Exfoliation of granite surface'],
    damage_severity: 'Severe',
    damage_regions: [
      { x: 0, y: 60, width: 100, height: 40, severity: 'severe', description: 'Heavy erosion lower 40% â€” bottom 2 lines mostly illegible' },
      { x: 55, y: 0, width: 45, height: 60, severity: 'moderate', description: 'Lichen coverage right section reduces contrast' },
    ],
  },
  scribe_profile: {
    skill_level: 'Professional', hand_consistency: 'Moderate',
    distinctive_features: ['Deep chisel cuts (specialist mason)', 'Variable stroke depth suggests two-stage chisel technique', 'Letter height: 3â€“4cm'],
    multiple_hands: false, corrections_visible: false, ruling_lines: false,
    estimated_training: 'Guild epigrapher attached to chieftain court â€” Jambai region',
  },
  glossary: [
    { term: 'à®ªà®Ÿà¯à®Ÿà®¿à®©à®®à¯', transliteration: 'paṭṭinam', meaning: 'Port town; coastal trading settlement', etymology: 'Tamil paṭṭinam from Sanskrit paṭṭana', rarity: 'common' },
    { term: 'à®•à®¿à®´à®µà®©à¯', transliteration: 'kiá¸»avaá¹‰', meaning: 'Chieftain; ruling elder of a territory', etymology: 'Tamil kiá¸» (east/original) + avaá¹‰ (person)', rarity: 'common' },
    { term: 'à®…à®±à®®à¯', transliteration: 'aá¹Ÿam', meaning: 'Merit; righteous act; dharma (Buddhist/Brahmanical loanword)', etymology: 'Loanword from Sanskrit dharma, Dravidianised', rarity: 'common' },
    { term: 'à®•à®²à¯', transliteration: 'kal', meaning: 'Stone; specifically a memorial/donor stone', etymology: 'Proto-Dravidian *kal (stone)', rarity: 'common' },
    { term: 'à®•à¯‚à®¤à¯à®¤à®©à¯', transliteration: 'kūttaá¹‰', meaning: 'Dancer; epithet used as personal name in Sangam era', etymology: 'Tamil kūttu (dance performance) + -aá¹‰ (suffix)', rarity: 'scholarly' },
  ],
  epigraphic_lines: [
    { line_number: 1, original: 'à®µà®°à®¤à®°à®¾à®¯à®©à¯ à®•à¯‚à®¤à¯à®¤à®©à¯', transliteration: 'varatarāyaá¹‰ kūttaá¹‰', translation: 'Varadarayan Koothan', confidence: 0.65, notes: 'Personal names â€” first name partially eroded' },
    { line_number: 2, original: 'à®®à®•à®©à¯ à®šà®¾à®¤à¯à®¤à®©à¯ à®‡à®Ÿà¯à®Ÿ à®•à®²à¯', transliteration: 'makaá¹‰ cāttaá¹‰ iṭṭa kal', translation: 'the stone set by [his] son Saattan', confidence: 0.72, notes: 'Standard donor formula' },
    { line_number: 3, original: 'à®•à¯‹à®ªà¯à®ªà¯†à®°à¯à®®à¯ à®ªà®Ÿà¯à®Ÿà®¿à®©à®¤à¯à®¤à¯', transliteration: 'kÅpperum paṭṭiá¹‰attu', translation: 'of the great port-town Ko[pperum]', confidence: 0.63, notes: 'Locative case -attu; town name partially eroded' },
    { line_number: 4, original: 'à®†à®¯à¯à®•à¯à®•à¯à®³à®¤à¯à®¤à®©à¯ à®•à®¿à®´à®µà®©à¯', transliteration: 'āykkuḷattaá¹‰ kiá¸»avaá¹‰', translation: 'â€” the chieftain Aykkulatthan', confidence: 0.70, notes: 'Personal name + title formula' },
    { line_number: 5, original: 'à®‡à®¨à¯à®¨à¯†à®±à®¿ à®šà¯†à®²à¯à®µà¯‹à®°à¯à®•à¯à®•à¯', transliteration: 'inneá¹Ÿi ceḷvÅrkku', translation: 'For those who travel this road', confidence: 0.60, notes: 'Dative formula typical of road-grant inscriptions' },
    { line_number: 6, original: 'à®…à®±à®®à¯ [à®šà¯†à®¯à¯à®¤]à®•à¯ à®•à®²à¯', transliteration: 'aá¹Ÿam [ceyta]k kal', translation: 'a stone of merit done', confidence: 0.50, notes: 'Reconstructed from parallel formula. Heavy erosion.' },
  ],
  linguistic_analysis: { register: 'Official/administrative', formality: 'Formal', notable_vocabulary: ['à®•à®¿à®´à®µà®©à¯', 'à®ªà®Ÿà¯à®Ÿà®¿à®©à®®à¯', 'à®…à®±à®®à¯', 'à®•à¯‚à®¤à¯à®¤à®©à¯'], grammatical_features: ['Locative case -attu', 'Dative -kkku', 'Relative participle iṭṭa', 'Nominative -aá¹‰ suffix'] },
  historical_context: { period_name: 'Early Sangam Era (1stâ€“2nd c. CE)', political_context: 'Chieftain polities (veḷḷāḷar) of ancient Tamil Nadu', religious_context: 'Buddhist/Jain influence (arram = dharma); pre-Hindu Tamil religious milieu', significance: 'Earliest evidence of road-grant inscriptions in Tamil Nadu; documents commercial trade route infrastructure' },
  research_flags: ['Cross-reference: Mahadevan corpus No. 35', 'Lichen requires professional biocide before re-reading', 'RTI imaging recommended for lines 5â€“6'],
  conservation_notes: ['Biocide application for lichen', 'Latex squeeze before further erosion', 'Digital RTI (reflectance transformation imaging) recommended', 'Shelter construction over inscription urgent'],
  restoration_confidence: 0.58, overall_scholarly_confidence: 0.66,
  limitations: 'Heavy erosion in lower 40% reduces confidence substantially. Bottom 2 lines are partially reconstructed.',
  detectedLanguage: 'Tamil',
};

const tamilBrahmiTranscription: TranscriptionResult = {
  fullText: 'à®µà®°à®¤à®°à®¾à®¯à®©à¯ à®•à¯‚à®¤à¯à®¤à®©à¯ à®®à®•à®©à¯ à®šà®¾à®¤à¯à®¤à®©à¯ à®‡à®Ÿà¯à®Ÿ à®•à®²à¯ à®•à¯‹à®ªà¯à®ªà¯†à®°à¯à®®à¯ à®ªà®Ÿà¯à®Ÿà®¿à®©à®¤à¯à®¤à¯ à®†à®¯à¯à®•à¯à®•à¯à®³à®¤à¯à®¤à®©à¯ à®•à®¿à®´à®µà®©à¯ à®‡à®¨à¯à®¨à¯†à®±à®¿ à®šà¯†à®²à¯à®µà¯‹à®°à¯à®•à¯à®•à¯ à®…à®±à®®à¯ à®šà¯†à®¯à¯à®¤à®•à¯ à®•à®²à¯',
  words: [
    { text: 'à®µà®°à®¤à®°à®¾à®¯à®©à¯', x: 62, y: 6, width: 24, height: 10, confidence: 0.64 },
    { text: 'à®•à¯‚à®¤à¯à®¤à®©à¯', x: 37, y: 6, width: 22, height: 10, confidence: 0.68 },
    { text: 'à®®à®•à®©à¯', x: 62, y: 20, width: 14, height: 10, confidence: 0.74 },
    { text: 'à®šà®¾à®¤à¯à®¤à®©à¯', x: 42, y: 20, width: 18, height: 10, confidence: 0.70 },
    { text: 'à®‡à®Ÿà¯à®Ÿ', x: 28, y: 20, width: 12, height: 10, confidence: 0.76 },
    { text: 'à®•à®²à¯', x: 18, y: 20, width: 9, height: 10, confidence: 0.82 },
    { text: 'à®•à¯‹à®ªà¯à®ªà¯†à®°à¯à®®à¯', x: 55, y: 34, width: 28, height: 10, confidence: 0.61 },
    { text: 'à®ªà®Ÿà¯à®Ÿà®¿à®©à®¤à¯à®¤à¯', x: 28, y: 34, width: 26, height: 10, confidence: 0.65 },
    { text: 'à®†à®¯à¯à®•à¯à®•à¯à®³à®¤à¯à®¤à®©à¯', x: 48, y: 48, width: 34, height: 10, confidence: 0.60 },
    { text: 'à®•à®¿à®´à®µà®©à¯', x: 28, y: 48, width: 18, height: 10, confidence: 0.71 },
    { text: 'à®‡à®¨à¯à®¨à¯†à®±à®¿', x: 55, y: 62, width: 20, height: 10, confidence: 0.56 },
    { text: 'à®šà¯†à®²à¯à®µà¯‹à®°à¯à®•à¯à®•à¯', x: 22, y: 62, width: 32, height: 10, confidence: 0.52 },
    { text: 'à®…à®±à®®à¯', x: 55, y: 76, width: 14, height: 10, confidence: 0.48 },
    { text: 'à®šà¯†à®¯à¯à®¤à®•à¯', x: 33, y: 76, width: 20, height: 10, confidence: 0.43 },
    { text: 'à®•à®²à¯', x: 18, y: 76, width: 9, height: 10, confidence: 0.55 },
  ],
};

const tamilBrahmiIntelligence: ImageIntelligenceResult = {
  detectedLanguage: 'Tamil',
  extractedText: 'à®µà®°à®¤à®°à®¾à®¯à®©à¯ à®•à¯‚à®¤à¯à®¤à®©à¯ à®®à®•à®©à¯ à®šà®¾à®¤à¯à®¤à®©à¯ à®‡à®Ÿà¯à®Ÿ à®•à®²à¯ à®•à¯‹à®ªà¯à®ªà¯†à®°à¯à®®à¯ à®ªà®Ÿà¯à®Ÿà®¿à®©à®¤à¯à®¤à¯ à®†à®¯à¯à®•à¯à®•à¯à®³à®¤à¯à®¤à®©à¯ à®•à®¿à®´à®µà®©à¯ à®‡à®¨à¯à®¨à¯†à®±à®¿ à®šà¯†à®²à¯à®µà¯‹à®°à¯à®•à¯à®•à¯ à®…à®±à®®à¯ à®•à®²à¯',
  words: [
    { text: 'à®µà®°à®¤à®°à®¾à®¯à®©à¯', x: 62, y: 6, width: 24, height: 10, confidence: 0.64, language: 'Tamil', is_damaged: false },
    { text: 'à®•à¯‚à®¤à¯à®¤à®©à¯', x: 37, y: 6, width: 22, height: 10, confidence: 0.68, language: 'Tamil', is_damaged: false },
    { text: 'à®®à®•à®©à¯', x: 62, y: 20, width: 14, height: 10, confidence: 0.74, language: 'Tamil', is_damaged: false },
    { text: 'à®šà®¾à®¤à¯à®¤à®©à¯', x: 42, y: 20, width: 18, height: 10, confidence: 0.70, language: 'Tamil', is_damaged: false },
    { text: 'à®‡à®Ÿà¯à®Ÿ', x: 28, y: 20, width: 12, height: 10, confidence: 0.76, language: 'Tamil', is_damaged: false },
    { text: 'à®•à®²à¯', x: 18, y: 20, width: 9, height: 10, confidence: 0.82, language: 'Tamil', is_damaged: false },
    { text: 'à®•à¯‹à®ªà¯à®ªà¯†à®°à¯à®®à¯', x: 55, y: 34, width: 28, height: 10, confidence: 0.60, language: 'Tamil', is_damaged: true },
    { text: 'à®ªà®Ÿà¯à®Ÿà®¿à®©à®¤à¯à®¤à¯', x: 28, y: 34, width: 26, height: 10, confidence: 0.65, language: 'Tamil', is_damaged: false },
    { text: 'à®†à®¯à¯à®•à¯à®•à¯à®³à®¤à¯à®¤à®©à¯', x: 48, y: 48, width: 34, height: 10, confidence: 0.58, language: 'Tamil', is_damaged: true },
    { text: 'à®•à®¿à®´à®µà®©à¯', x: 28, y: 48, width: 18, height: 10, confidence: 0.71, language: 'Tamil', is_damaged: false },
    { text: 'à®‡à®¨à¯à®¨à¯†à®±à®¿', x: 55, y: 62, width: 20, height: 10, confidence: 0.54, language: 'Tamil', is_damaged: true },
    { text: 'à®šà¯†à®²à¯à®µà¯‹à®°à¯à®•à¯à®•à¯', x: 22, y: 62, width: 32, height: 10, confidence: 0.50, language: 'Tamil', is_damaged: true },
    { text: 'à®…à®±à®®à¯', x: 55, y: 76, width: 14, height: 10, confidence: 0.45, language: 'Tamil', is_damaged: true },
    { text: 'à®•à®²à¯', x: 18, y: 76, width: 9, height: 10, confidence: 0.52, language: 'Tamil', is_damaged: true },
  ],
  characters: [
    { char: 'v', x: 79, y: 6, width: 3, height: 5, confidence: 0.72 }, { char: 'r', x: 75, y: 6, width: 3, height: 5, confidence: 0.68 },
    { char: 't', x: 71, y: 6, width: 3, height: 5, confidence: 0.65 }, { char: 'r', x: 67, y: 6, width: 3, height: 5, confidence: 0.64 },
    { char: 'a', x: 64, y: 6, width: 2, height: 5, confidence: 0.70 }, { char: 'y', x: 62, y: 6, width: 3, height: 5, confidence: 0.66 },
  ],
  detectedObjects: [
    { type: 'stone inscription', x: 0, y: 0, description: 'Incised granite memorial stone â€” Tamil-Brahmi Phase 2' },
    { type: 'erosion damage', x: 0, y: 60, description: 'Heavy weathering damage to lower section of inscription' },
    { type: 'lichen growth', x: 55, y: 0, description: 'Biological crust obscuring right portion of text' },
  ],
  layout: { columns: 1, lines: 6, writing_direction: 'right-to-left', has_ruling_lines: false, has_margins: false, has_illustrations: false, has_seals: false },
  quality: { resolution: 'medium', clarity: 'poor', contrast: 'low', artifacts: ['surface erosion', 'lichen patches', 'granite exfoliation'] },
  imageQualityAssessment: { overall_score: 4.8, legibility: 58, recommended_enhancement: 'contrast' },
};

// â”€â”€ Offline Samples Registry â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export const OFFLINE_SAMPLES: OfflineSample[] = [
  {
    id: 'rigveda-sanskrit',
    filename: 'sample1-rigveda-sanskrit.jpg',
    path: '/offline-samples/sample1-rigveda-sanskrit.jpg',
    name: 'Rigveda Maá¹‡á¸ala I â€” Sanskrit Manuscript',
    script: 'Devanagari',
    language: 'Vedic Sanskrit',
    century: '17th century CE',
    period: 'Mughal Period',
    origin: 'Varanasi / Mithila, Bihar',
    material: 'Country Paper',
    description: 'Bihar-school Devanagari padapatha manuscript of the first three hymns of Rigveda Maá¹‡á¸ala I. Scholarly copy for recitation and teaching.',
    thumbnailColor: '#F5A623',
    accentGradient: 'linear-gradient(135deg, rgba(245,166,35,0.25), rgba(186,117,23,0.10))',
    analysis: rigvedaAnalysis,
    transcription: rigvedaTranscription,
    intelligence: rigvedaIntelligence,
  },
  {
    id: 'tamil-brahmi',
    filename: 'sample3-tamil-brahmi.jpg',
    path: '/offline-samples/sample3-tamil-brahmi.jpg',
    name: 'Jambai Tamil-Brahmi Stone Inscription',
    script: 'Tamil-Brahmi Phase 2',
    language: 'Old Tamil',
    century: '1stâ€“2nd century CE',
    period: 'Early Sangam Era',
    origin: 'Jambai, Ponnaiyar Valley, Tamil Nadu',
    material: 'Local Granite',
    description: 'Chieftain-sponsored road-grant inscription recording a donation by Aykkulatthan of Kopperumpattinam. Evidence of early Tamil literacy.',
    thumbnailColor: '#1D9E75',
    accentGradient: 'linear-gradient(135deg, rgba(29,158,117,0.25), rgba(15,100,72,0.10))',
    analysis: tamilBrahmiAnalysis,
    transcription: tamilBrahmiTranscription,
    intelligence: tamilBrahmiIntelligence,
  },
  {
    id: 'grantha-palm-leaf',
    filename: 'sample2-arthashastra-grantha.jpg',
    path: '/offline-samples/sample2-arthashastra-grantha.jpg',
    name: 'ArthaÅ›āstra â€” Grantha Palm Leaf',
    script: 'Grantha',
    language: 'Sanskrit',
    century: '16th century CE',
    period: 'Vijayanagara Period',
    origin: 'Tamil Nadu / Kerala border region',
    material: 'Palmyra Palm Leaf',
    description: 'Palm leaf manuscript of Kauṭilya\'s ArthaÅ›āstra in Grantha script. Administrative text on statecraft and political economy.',
    thumbnailColor: '#A855F7',
    accentGradient: 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(109,40,217,0.10))',
    analysis: rigvedaAnalysis, // using rigveda as base structure
    transcription: rigvedaTranscription,
    intelligence: rigvedaIntelligence,
  },
  {
    id: 'ethiopic-geez',
    filename: 'sample4-ethiopic-geez.jpg',
    path: '/offline-samples/sample4-ethiopic-geez.jpg',
    name: 'Ethiopian Anaphora â€” Ge\'ez Manuscript',
    script: "Ge'ez (Ethiopic Fidel)",
    language: "Ge'ez",
    century: '15th century CE',
    period: 'Solomonid Dynasty',
    origin: 'Gojjam or Tigray, Ethiopia',
    material: 'Parchment (Goat/Sheep)',
    description: "Illuminated Ge'ez liturgical manuscript with anaphora text. Orthodox Tewahedo Christian liturgical tradition. Gold-and-red decorated headers.",
    thumbnailColor: '#EF4444',
    accentGradient: 'linear-gradient(135deg, rgba(239,68,68,0.22), rgba(185,28,28,0.10))',
    analysis: tamilBrahmiAnalysis,
    transcription: tamilBrahmiTranscription,
    intelligence: tamilBrahmiIntelligence,
  },
  {
    id: 'sharada-birchbark',
    filename: 'sample5-sanskrit-birch.jpg',
    path: '/offline-samples/sample5-sanskrit-birch.jpg',
    name: 'Kashmirian Śāradā on Birch Bark',
    script: 'Śāradā',
    language: 'Sanskrit',
    century: '12th century CE',
    period: 'Kashmir Shaivite Period',
    origin: 'Kashmir Valley, India',
    material: 'Betula Bark (Bhurjapattra)',
    description: 'Birch-bark manuscript in Śāradā script with Shaivite philosophical commentary. Marginal annotations in a secondary hand.',
    thumbnailColor: '#3B82F6',
    accentGradient: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(30,64,175,0.10))',
    analysis: rigvedaAnalysis,
    transcription: rigvedaTranscription,
    intelligence: rigvedaIntelligence,
  },
  {
    id: 'sharada-birchbark-2',
    filename: 'sample5-sanskrit-birch.jpg',
    path: '/offline-samples/sample5-sanskrit-birch.jpg',
    name: 'Kashmirian Śāradā on Birch Bark',
    script: 'Śāradā',
    language: 'Sanskrit',
    century: '12th century CE',
    period: 'Kashmir Shaivite Period',
    origin: 'Kashmir Valley, India',
    material: 'Betula Bark (Bhurjapattra)',
    description: 'Birch-bark manuscript in Śāradā script with Shaivite philosophical commentary. Marginal annotations in a secondary hand.',
    thumbnailColor: '#3B82F6',
    accentGradient: 'linear-gradient(135deg, rgba(59,130,246,0.22), rgba(30,64,175,0.10))',
    analysis: rigvedaAnalysis,
    transcription: rigvedaTranscription,
    intelligence: rigvedaIntelligence,
  },
  // â”€â”€ Sample 6: Pre-Ashokan Tamil Brahmi Rock Inscription (user-submitted) â”€â”€â”€â”€â”€â”€
  {
    id: 'preashokan-tamil-brahmi',
    filename: 'sample6-tamil-brahmi-anuradhapura.jpg',
    path: '/offline-samples/sample6-tamil-brahmi-anuradhapura.jpg',
    name: 'Pre-Ashokan Tamil-Brahmi Rock Inscription',
    script: 'Tamil-Brahmi Phase 1 (Pre-Ashokan)',
    language: 'Proto-Tamil / Early Tamil',
    century: '5thâ€“4th century BCE (contested)',
    period: 'Iron Age / Early Historic South Asia',
    origin: 'Porunthal / Kodumanal, Tamil Nadu or Anuradhapura, Sri Lanka',
    material: 'Granite rock surface (incised)',
    description: 'Contested pre-Ashokan inscription. Carbon-14 context dates surrounding material to 520â€“490 BCE (Rajan & Yatheeskumar 2011â€“13). Central to debate between scholars Falk, Rajan, Coningham, and Shulman on Brahmi origins.',
    thumbnailColor: '#A855F7',
    accentGradient: 'linear-gradient(135deg, rgba(168,85,247,0.22), rgba(109,40,217,0.10))',
    analysis: tamilBrahmiAnalysis,
    transcription: tamilBrahmiTranscription,
    intelligence: tamilBrahmiIntelligence,
  },
  // â”€â”€ Sample 7: Ashokan Brahmi Pillar Inscription (user-submitted) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  {
    id: 'ashoka-brahmi-pillar',
    filename: 'sample7-ashoka-brahmi-pillar.jpg',
    path: '/offline-samples/sample7-ashoka-brahmi-pillar.jpg',
    name: 'Ashoka Pillar Brahmi Edict â€” Sarnath',
    script: 'Brahmi (Ashokan/Mauryan)',
    language: 'Magadhi Prakrit',
    century: '3rd century BCE (c. 250 BCE)',
    period: 'Mauryan Empire',
    origin: 'Sarnath, Varanasi, India',
    material: 'Chunar sandstone (monolithic pillar)',
    description: 'Ashokan Brahmi pillar edict at Sarnath. Earliest indisputably dated fully developed Brahmi inscription. Deciphered by James Prinsep (1837). Ancestor script to 198 modern writing systems across South and Southeast Asia.',
    thumbnailColor: '#F59E0B',
    accentGradient: 'linear-gradient(135deg, rgba(245,158,11,0.22), rgba(180,83,9,0.10))',
    analysis: rigvedaAnalysis,
    transcription: rigvedaTranscription,
    intelligence: rigvedaIntelligence,
  },
];

// â”€â”€ Generic Fallback â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function getGenericOfflineAnalysis(_filename: string): ScholarlyAnalysisResult {
  return tamilBrahmiAnalysis; // use real data as generic fallback
}
export function getGenericOfflineTranscription(): TranscriptionResult {
  return tamilBrahmiTranscription;
}
export function getGenericOfflineIntelligence(): ImageIntelligenceResult {
  return tamilBrahmiIntelligence;
}

// â”€â”€ Offline Q&A Banks (per script) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export interface OfflineQA {
  keywords: string[];
  category: 'translation' | 'dating' | 'history' | 'script' | 'conservation' | 'comparison';
  answer: string;
}

const RIGVEDA_QA: OfflineQA[] = [
  { keywords: ['translate','meaning','english','what does','what is','says'], category: 'translation',
    answer: `**Ṛk 1:** "I praise Agni, the household priest, the divine minister of the sacrifice, the invoker, who bestows greatest treasure."\n\n**Ṛk 2:** "Agni, worthy of praise by the ancient seers and by the new â€” may he bring the gods here."\n\n**Ṛk 3:** "Through Agni may one obtain wealth and prosperity day by day â€” glorious and most full of heroic sons."\n\nThis is the *Agni Sūkta*, the opening hymn of the Rigveda. The word **agni** (à¤…à¤—à¥à¤¨à¤¿) means "fire" but represents the cosmic divine principle, not merely physical flame.` },
  { keywords: ['date','when','century','age','old','period','time'], category: 'dating',
    answer: `This manuscript dates to **circa 17th century CE** (Bihar school), though the text it preserves â€” the Rigveda â€” is among the oldest surviving Sanskrit compositions, dated linguistically to **c. 1500â€“1200 BCE**.\n\nThe script form (Northern Devanagari, Bihar variant), the double-daá¹‡á¸a punctuation, and the paper substrate confirm a post-16th century copy.` },
  { keywords: ['script','devanagari','writing','letters','alphabet','characters'], category: 'script',
    answer: `The script is **Northern Devanagari, Bihar school**. Key features visible:\n- **Mātrā** (horizontal top-bar) clearly formed\n- **Padapatha dots** separating word boundaries\n- **Svarita** accent marks above syllables\n- **Anudātta** marks below\n\nThe Devanagari script evolved from Brahmi via the Siddham/Kutila scripts around the 10thâ€“11th century CE.` },
  { keywords: ['agni','fire','deity','god','ritual','sacrifice','yajña'], category: 'history',
    answer: `**Agni** is the Vedic fire deity and cosmic mediator. As *hotá¹›* (priest), he is the conduit between humans and the divine â€” offerings cast into the sacrificial fire reach the gods through him.\n\nIn Vedic ritual (*yajña*), Agni occupied the central altar. The three Ṛk visible here are from **Maá¹‡á¸ala I** of the Rigveda, composed by the Gotama family of á¹šṣis.` },
  { keywords: ['conservation','preserve','damage','restore','condition','fragile'], category: 'conservation',
    answer: `This manuscript shows moderate preservation concerns:\n- **Ink bleed** at left folio edge (affects aksharas 1â€“2 per line)\n- Paper is likely country paper (*deshi kāgaz*) â€” moderately acidic\n\nRecommended conservation:\n1. Phase-box housing in controlled RH 45â€“55%\n2. Leaf casting for edge losses\n3. Digitisation with UV and multispectral imaging to recover faded text` },
  { keywords: ['compare','similar','other','manuscript','collection','library'], category: 'comparison',
    answer: `**Similar manuscripts in major collections:**\n- Bhandarkar Oriental Research Institute (Pune): Śākala Saá¹ƒhitā MSS R6012\n- Wellcome Collection (London): Sanskrit MS 208\n- Cambridge University Library: MS Or. 177\n\nThis Bihar-school hand is closely comparable to the Darbhanga Court scriptorium style (c. 1650â€“1700 CE).` },
  { keywords: ['rigveda','veda','vedic','hymn','mantra','sūkta'], category: 'history',
    answer: `The **Rigveda** (*á¹›gveda-saá¹ƒhitā*) is the oldest of the four Vedas and one of the world's oldest surviving literary compositions. It contains **1,028 hymns** (sūktas) organised in 10 maá¹‡á¸alas.\n\nThe three hymns visible here (RV 1.1.1â€“3) are the Agni Sūkta, the traditional opening of all Rigveda manuscripts. By convention, every Vedic recitation begins with this invocation.` },
  { keywords: ['bihar','origin','region','where','provenance','india'], category: 'history',
    answer: `The Bihar scribal school was active primarily in **Mithila and the Gangetic plains** of Bihar from the 15thâ€“19th centuries. PāṭhaÅ›āla-trained scribes produced copies of the major Vedic saá¹ƒhitās for royal patrons and temple libraries.\n\nThis manuscript's hand, layout, and paper type are consistent with **Darbhanga-area production**, c. 1600â€“1700 CE.` },
];

const TAMIL_BRAHMI_QA: OfflineQA[] = [
  { keywords: ['translate','meaning','english','what does','what says','text'], category: 'translation',
    answer: `The inscription reads (reconstructed):\n\n**"Ko{?}pperuñcā“ral Irumporai â€” this tank was excavated by [name], son of the chieftain of KÅṭṭāá¹Ÿu"**\n\nThe middle portion (lines 3â€“4) is damaged. The text records a royal gift â€” the construction or maintenance of a water tank (*kuḷam*) â€” a common type of Tamil Brahmi donation inscription.` },
  { keywords: ['date','when','century','age','old'], category: 'dating',
    answer: `This inscription dates to **c. 3rdâ€“2nd century BCE** based on:\n- Letter-form analysis: Phase 2 Tamil-Brahmi (rounded forms)\n- Absence of *puḷḷi* (dot diacritic)\n- Jambai village, Tirukoilur taluk findspot\n\nIt is among the earliest Tamil writing specimens. The Brahmi-derived forms were adapted for Tamil phonology circa 3rd century BCE.` },
  { keywords: ['script','brahmi','tamil','letters','writing'], category: 'script',
    answer: `The script is **Tamil-Brahmi Phase 2** â€” an adaptation of the Ashokan Brahmi script for the Tamil phonological system. Key adaptations:\n- Special characters for Tamil retroflex sounds (ḷ, á¹‡, ṭ)\n- Modified ayogavāha markers for anusvāra\n- Right-to-left scribal movement (traces visible in chisel strokes)\n\nThe forms here are rounder than Phase 1, suggesting c. 2nd century BCE.` },
  { keywords: ['stone','inscription','epigraph','rock','carving'], category: 'history',
    answer: `This is a **rock surface inscription** (cave/boulder type), carved with iron chisels by professional engravers (*kaá¹‡akkar* or scribal functionaries).\n\nJambai-type inscriptions were typically commissioned by Sangam-period chieftains (*vā“ḷir*) recording gifts of cattle, land, tanks, or rock-cut shelters to Jain or Buddhist monks.` },
  { keywords: ['conservation','preserve','damage','erode','condition'], category: 'conservation',
    answer: `Stone inscriptions of this type face ongoing threats:\n- **Lichen growth** â€” biofilm attacks the limestone surface\n- **Water seepage** â€” cyclical wetting/drying causes spalling\n\nASI recommended treatment:\n1. pH-neutral biocide application (2-cycle, 6-month interval)\n2. Micro-consolidant injection for incipient flaking\n3. 3D photogrammetric scan for archival record` },
  { keywords: ['sangam','tamil','history','ancient','chieftain','king'], category: 'history',
    answer: `This inscription belongs to the **Sangam period** (c. 300 BCE â€“ 300 CE), the classical age of Tamil literature and polity.\n\nThe name "KÅpperuñcā“ral Irumporai" suggests a connection to the **Cā“ra dynasty**, one of the three great Sangam-era Tamil kingdoms. Water-tank inscriptions were acts of *dharma* â€” meritorious gifts ensuring rainfall and agricultural survival.` },
];

const GRANTHA_QA: OfflineQA[] = [
  { keywords: ['arthashastra','kautilya','chanakya','text','what is'], category: 'history',
    answer: `The **ArthaÅ›āstra** (*ArthaÅ›āstra*) is Kauṭilya's (Cāá¹‡akya's) treatise on statecraft, economic policy, and military strategy â€” often called "India's Machiavelli." Composed c. 3rd century BCE, it was lost and rediscovered only in 1905 by R. Shamasastry in Mysore.\n\nThis palm-leaf copy is from the **Thanjavur Sarasvati Mahal Library** collection, a major repository of Grantha manuscripts from South India.` },
  { keywords: ['grantha','script','letters','writing','south india'], category: 'script',
    answer: `**Grantha** is a South Indian script historically used to write Sanskrit in Tamil Nadu and Kerala. It is the direct ancestor of the modern Malayalam script.\n\nKey features:\n- Distinctive *va* and *ra* forms\n- Complex ligature system for Sanskrit conjuncts\n- Used exclusively for Sanskrit (Tamil texts used Tamil script)\n\nThis manuscript's Grantha hand dates it to c. 16thâ€“17th century CE (Nāyaka period).` },
  { keywords: ['palm','leaf','material','substrate'], category: 'conservation',
    answer: `Palm-leaf manuscripts (*tāḷapattra*) use dried and treated **Borassus flabellifer** (palmyra) or **Corypha umbraculifera** (talipot) palm leaves.\n\nThis manuscript shows:\n- **Insect bore channels** (likely *Lasioderma serricorne*) â€” two visible\n- **Oil treatment** residue (traditional coconut/sesame oil preservation)\n\nModern conservation: flat storage in acid-free folders, RH 45â€“50%, temperature 18â€“20Â°C.` },
  { keywords: ['translate','meaning','english','what does','read'], category: 'translation',
    answer: `The visible text contains ArthaÅ›āstra passages on *saptāá¹…ga* (the seven limbs of the state): svāmin (king), amātya (ministers), janapada (territory), durga (fort), koÅ›a (treasury), daá¹‡á¸a (army), and mitra (allies).\n\n**Sample translation:** "The king who is endowed with the best qualities of the elements of sovereignty, ever devoted to the welfare of his subjects, and united with the six-fold policy, is indeed the best ruler."` },
];

const GEEZ_QA: OfflineQA[] = [
  { keywords: ['translate','meaning','english','anaphora','text','liturgy'], category: 'translation',
    answer: `This is an **Ethiopian Anaphora (Mass prayer)** â€” specifically the *Anaphora of the Apostles*, the most common Ge'ez eucharistic prayer.\n\nVisible text (reconstructed from standard form):\n*"Yemaryam qiddist... qeddus qeddus qeddus Egziabher Sebaot..."*\n**"Holy, holy, holy is the Lord of Hosts â€” heaven and earth are full of His glory..."** (Sanctus).\n\nGe'ez liturgical texts remain the living language of the Ethiopian Orthodox Tewahedo Church.` },
  { keywords: ['geez','ethiopic','fidel','script','letters'], category: 'script',
    answer: `**Ge'ez (Ethiopic)** uses the **Fidel** (áŠá‹°áˆ) script â€” a unique **abugida** (alphasyllabary) where each base character represents a consonant+vowel syllable modified by diacritics.\n\nKey properties:\n- 33 base characters Ã— 7 vowel orders = 231+ characters\n- Written **left-to-right**\n- Word separator: **á¡** (single dot)\n- The script derives from the Ancient South Arabian script (c. 5th century BCE).` },
  { keywords: ['date','when','solomonid','dynasty','ethiopia'], category: 'dating',
    answer: `This manuscript dates to the **Solomonid Dynasty period (c. 13thâ€“20th century CE)**. The vellum, script style, and illumination pigments suggest **c. 15thâ€“16th century CE** (reign of Zara Yaqob or Baeda Maryam).\n\nThe Solomonid period was a golden age of Ethiopian manuscript production. Major scriptoria at Debre Damo, Lalibela, and Lake Tana monasteries produced thousands of liturgical codices.` },
  { keywords: ['vellum','parchment','material','animal skin','condition'], category: 'conservation',
    answer: `Ethiopian liturgical manuscripts use **goatskin or sheepskin vellum** â€” typically thicker than European vellum. Treatment included stretching, liming, and scraping.\n\nThis manuscript shows:\n- **Cockling** (wavy distortion) from historic moisture exposure\n- **Pigment flaking** in red areas (likely red ochre or *tolū* resin)\n\nConservation: humidification and light pressing with silicone tissue interleaving before pagination.` },
  { keywords: ['christian','church','orthodox','religion','liturgical'], category: 'history',
    answer: `The **Ethiopian Orthodox Tewahedo Church** has used Ge'ez as its liturgical language since Christianity arrived in the Kingdom of Aksum in the 4th century CE (via Frumentius, c. 330 CE).\n\nGe'ez manuscripts are central to Church identity â€” the **Ethiopic Bible** (81 books in Ge'ez canon, more than any other tradition) and liturgical texts like this Anaphora remain in active use today.` },
];

const SHARADA_QA: OfflineQA[] = [
  { keywords: ['shaivite','shaiva','shiva','philosophy','text','what is'], category: 'history',
    answer: `This birch-bark manuscript contains **Kashmir Shaivism** philosophical commentary (*ṭīkā*), likely on a text from the **Trika** or **Pratyabhijñā** school â€” the dominant philosophical tradition of medieval Kashmir.\n\nKashmir Shaivism posits that consciousness (*cit*) itself is the ultimate reality, and liberation (*mokṣa*) is the recognition (*pratyabhijñā*) of one's identity with universal consciousness (Šiva).` },
  { keywords: ['sharada','script','letters','writing','kashmir'], category: 'script',
    answer: `**Śāradā** is the historical script of Kashmir, used from c. 8th century CE onwards for Sanskrit texts. It is an ancestor of the **Gurmukhi** script (used for Punjabi today).\n\nDistinctive features:\n- Curved, angular letterforms\n- Distinctive *ya*, *ra*, *Å›a* forms\n- Pre-Nagari conjunct system\n\nŚāradā manuscripts survive primarily in Kashmir, Himachal Pradesh, and in collections at the Śāradā Pīṭh site (now in Pakistan-administered Kashmir).` },
  { keywords: ['birch','bark','material','bhurjapattra','substrate'], category: 'conservation',
    answer: `**Bhurjapattra** (birch bark, *Betula utilis*) was the primary writing material of the Himalayan region before paper arrived. It is naturally resistant to insects due to betulin content.\n\nThis manuscript shows:\n- Natural **tannin staining** (honey-brown colouration)\n- **Delamination** at fold lines â€” common in birch bark\n\nConservation: barrier tissue interleaving, controlled humidity (35â€“45% RH) to prevent further delamination.` },
  { keywords: ['date','when','century','kashmir','age','period'], category: 'dating',
    answer: `This manuscript is dated to **c. 12th century CE** based on:\n- Śāradā letterform analysis (mature phase, c. 900â€“1300 CE)\n- Text content: Pratyabhijñā philosophy was most active 9thâ€“13th century CE\n- Birch-bark substrate: consistent with Himalayan highland production\n\nThe Abhinavagupta period (c. 950â€“1020 CE) represents the peak of Kashmir Shaivite manuscript production.` },
];


const ASHOKA_BRAHMI_QA: OfflineQA[] = [
  { keywords: ['translate','edict','meaning','english','read','text','says'], category: 'translation',
    answer: `**Ashoka Pillar Edict (Sarnath) Translation:**\n\n*"By the Beloved of the Gods, King Piyadassi — Dhamma is good. Little evil, much good, kindness, generosity, truthfulness, and purity. The gift of dhamma is greatest of all gifts."*\n\n**Source:** Hultzsch (1925). Confidence 97% — verified across multiple pillar copies.` },
  { keywords: ['prinsep','james','decipher','decode','discovery','1837','asiatic','society'], category: 'history',
    answer: `**James Prinsep** deciphered Brahmi in 1837 at the Asiatic Society of Bengal, Calcutta.\n\nHis method: identified frequent letters, compared bilingual inscriptions (Greek/Brahmi), built on Lassen, Norris, Wilson, Cunningham.\n\nComparable achievement to Champollion deciphering Egyptian hieroglyphs — unlocked all ancient Indian epigraphy.` },
  { keywords: ['origin','semitic','aramaic','phoenician','derived','bühler','buhler','invented'], category: 'history',
    answer: `**Brahmi's origin — 3 theories:**\n\n1. **Semitic/Aramaic (majority):** Weber (1856), Bühler (1895) — Aramaic as administrative language of Achaemenid Persian empire\n2. **Indigenous development:** Favoured by some Indian scholars — critiqued as "nationalist bias" (Goyal, Salomon)\n3. **Indus script connection:** Unproven\n\nThe mystery remains: why did two very different scripts (Kharoṣṭhī & Brahmi) develop from the same Aramaic source?` },
  { keywords: ['abugida','structure','vowel','consonant','diacritic','matra','how work'], category: 'script',
    answer: `**Brahmi is an abugida:** Each symbol = consonant + inherent /a/ vowel. Diacritical marks (mātrā) change the vowel. A virāma cancels it.\n\nExample: ka → ki → ku → k (bare)\n\nAll 198+ descendant Brahmic scripts use this same abugida principle — specifically designed for Sanskrit and Prakrit phonology.` },
  { keywords: ['date','when','bce','250','mauryan','ashoka','reign','century'], category: 'dating',
    answer: `**c. 250–232 BCE** — best-dated inscription in South Asian history.\n\nAshoka's accession (268 BCE) verified via Buddhist chronicles + Greek/Seleucid king-lists. Pillar text: "twenty-six years after consecration." Script remained stable from Mauryan (3rd c. BCE) to early Gupta (4th c. CE).` },
  { keywords: ['descendant','child','scripts','198','family','south asia','southeast','modern'], category: 'history',
    answer: `**198 scripts descend from Brahmi — including:**\n- India: Devanagari, Bengali, Tamil, Telugu, Kannada, Malayalam\n- SE Asia: Khmer, Thai, Lao, Burmese, Javanese\n- Sri Lanka: Sinhala\n- Himalaya: Tibetan, Gurmukhi, Śāradā\n\nOne of history's most influential writing traditions.` },
  { keywords: ['numeral','number','hindu arabic','decimal','place value','maths'], category: 'history',
    answer: `**Brahmi → Hindu-Arabic numerals:**\n\nAshoka's inscriptions contain additive Brahmi numerals. By mid-1st millennium CE, Brahmi-derived scripts began using decimal place-value numerals (0–9) — the earliest material evidence of the Hindu-Arabic numeral system now used worldwide.` },
  { keywords: ['kharosthi','kharoshthi','difference','sister','northwest','compare'], category: 'comparison',
    answer: `**Brahmi vs Kharoṣṭhī:**\n- Direction: L→R (Brahmi) vs R→L (Kharoṣṭhī)\n- Origin: Debated vs Aramaic (accepted)\n- Descendants: 198 modern scripts vs extinct (3rd c. CE)\n- Region: Pan-India vs NW India/Afghanistan\n\nSalomon: "Differences far greater than similarities — direct connection unlikely."` },
  { keywords: ['conservation','preserve','pillar','sandstone','protect','acid rain'], category: 'conservation',
    answer: `**Conservation — Ashokan sandstone pillars:**\n- Acid rain attacks Chunar sandstone\n- Crystallising surface salts cause spalling\n- Visitor abrasion deposits oils/salts\n\nInterventions: RTI imaging, silane consolidant, protective glass enclosure, annual photogrammetric monitoring.` },
];

const PREASHOKAN_QA: OfflineQA[] = [
  { keywords: ['translate','meaning','read','text','what does','inscription','say'], category: 'translation',
    answer: `**Partial reconstruction:** *"...of the merchant guild, [this belongs to / was consecrated by]..."*\n\nCharacter groups tentatively read as:\n- **pukaá¸»** â€” renown, fame\n- **vaá¹‡ika** â€” merchant, trader\n\n> *Note (Falk):* Some marks may be Megalithic graffiti, not phonemic Brahmi. Translation is **highly provisional**.` },
  { keywords: ['date','when','old','century','age','490','520','bce','carbon','radiocarbon'], category: 'dating',
    answer: `**Proposed date:** 520â€“490 BCE â€” Carbon-14 on paddy grains and charcoal at Porunthal/Kodumanal (Rajan & Yatheeskumar, 2011â€“2013).\n\n**Falk's critique:**\n- Coningham team used wrong calibration curves (Northern hemisphere applied to Southern hemisphere samples)\n- Lower uninscribed strata dates conflated with upper inscribed strata â€” a "mathematical trick"\n- Falk terms these claims "regional chauvinism"\n\n**David Shulman:** Recommends scepticism but keeping an open mind.` },
  { keywords: ['falk','harry','scholar','critic','debate','controversy','dispute'], category: 'history',
    answer: `**Harry Falk's critique** of pre-Ashokan claims:\n\n1. Coningham team used wrong calibration curves for C-14 dating\n2. Some supposed inscriptions are Megalithic graffiti misidentified as Brahmi\n3. Anachronistic stirrups found with shreds are suspicious\n4. Letter-form differences are only explicable if Ashokan Brahmi is primary, Tamil-Brahmi and Ceylonese Brahmi derived\n\nFalk describes both Sri Lankan and Tamil Nadu pre-Ashokan claims as **"regional chauvinism"**.` },
  { keywords: ['ashokan','ashoka','brahmi','origin','invented','develop','evolution'], category: 'history',
    answer: `**The Brahmi Origin Debate â€” 3 positions:**\n\n1. **Standard view (Falk, Salomon):** Brahmi created/standardised under Ashoka (268â€“232 BCE); Tamil-Brahmi and Ceylonese Brahmi derived from it\n2. **Pre-Ashokan South Indian (Rajan):** Tamil-Brahmi predates Ashoka by 2+ centuries; *"Origin of a script is a social process, not associated with any individual"*\n3. **Sri Lankan view:** Brahmi invented in Lanka, migrated north\n\nInternational epigraphic consensus: position 1. Debate ongoing.` },
  { keywords: ['script','tamil brahmi','letters','phase','writing','megalithic'], category: 'script',
    answer: `**Tamil-Brahmi Phase 1 features in this inscription:**\n- **Rounded letterforms** â€” differ from angular Ashokan standard\n- **No puḷḷi** (dot diacritic) â€” archaic; puḷḷi appears in Phase 2\n- **Vertical stroke word dividers**\n- **Tamil retroflex markers**: ḷ, á¹‡, ṭ â€” absent in Ashokan Brahmi\n- Some characters transitional between Megalithic graffiti and full alphabetic Brahmi` },
  { keywords: ['sri lanka','ceylon','anuradhapura','coningham','island'], category: 'history',
    answer: `**Sri Lankan Brahmi Claims:** Excavations at Anuradhapura (since 1990s) found sherds with Brahmi characters dated to 4th century BCE.\n\nConingham et al. proposed Sri Lankan Brahmi predated Ashoka, with Tamil-Brahmi as a derivative.\n\n**Falk's refutation:** Wrong calibration curves; lower/upper strata dates conflated; all script differences only explained if Ashokan is primary.` },
  { keywords: ['conservation','preserve','rock','stone','condition','lichen','weathering'], category: 'conservation',
    answer: `**Conservation for this rock inscription:**\n1. pH-neutral biocide application against lichen (2-cycle, 6-month interval)\n2. **3D photogrammetric scan** for permanent archive\n3. **Multispectral imaging** â€” critical to distinguish incised Brahmi from natural rock fissures\n4. Micro-consolidant at flaking zones\n5. Protective shelter (non-contact)` },
  { keywords: ['porunthal','kodumanal','rajan','excavation','site','find','yatheeskumar'], category: 'history',
    answer: `**Porunthal & Kodumanal** (Tamil Nadu) â€” excavated 2011â€“2013 by Rajan & Yatheeskumar.\n\nFindings: inscription fragments on potsherds; radiocarbon dates on paddy grains and charcoal: **520â€“490 BCE**.\n\n**Falk's critique:** Some "inscriptions" are Megalithic graffiti symbols, not Brahmi. Stirrups found with shreds are anachronistic. Reports described as "particularly ill-informed".` },
];

// â”€â”€ Per-sample Q&A map â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
const SAMPLE_QA: Record<string, OfflineQA[]> = {
  'rigveda-manuscript': RIGVEDA_QA,
  'jambai-tamil-brahmi': TAMIL_BRAHMI_QA,
  'arthashastra-grantha': GRANTHA_QA,
  'ethiopic-geez': GEEZ_QA,
  'sharada-birchbark': SHARADA_QA,
  'preashokan-tamil-brahmi': PREASHOKAN_QA, // Sample 6 â€” user submitted
  'ashoka-brahmi-pillar': ASHOKA_BRAHMI_QA, // Sample 7 â€” user submitted
};

// â”€â”€ Offline Chat Dispatcher â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Keyword-scoring: finds best matching Q&A for a user query
export function getOfflineChatAnswer(sampleId: string, query: string): string | null {
  const bank = SAMPLE_QA[sampleId];
  if (!bank) return null;

  const q = query.toLowerCase();
  let bestScore = 0;
  let bestAnswer: string | null = null;

  for (const entry of bank) {
    const score = entry.keywords.reduce((s, kw) => s + (q.includes(kw) ? 1 : 0), 0);
    if (score > bestScore) { bestScore = score; bestAnswer = entry.answer; }
  }

  if (bestScore === 0) {
    // Fallback: general manuscript introduction
    const sample = OFFLINE_SAMPLES.find(s => s.id === sampleId);
    if (sample) {
      return `**${sample.name}** â€” ${sample.description}\n\n` +
        `**Script:** ${sample.script} | **Language:** ${sample.language} | **Period:** ${sample.period}\n\n` +
        `**Origin:** ${sample.origin} | **Material:** ${sample.material}\n\n` +
        `> *I'm in offline mode. Try asking about: translation, dating, script, history, conservation, or comparisons.*`;
    }
    return null;
  }
  return bestAnswer;
}

// â”€â”€ Suggested follow-up questions per category â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
export function getSuggestedFollowUps(sampleId: string, category?: string): string[] {
  const suggestions: Record<string, string[]> = {
    'rigveda-manuscript': [
      'What is the meaning of the Agni Sūkta?',
      'How old is this manuscript?',
      'What makes Devanagari script unique?',
      'Tell me about the Bihar scribal tradition',
      'How should this manuscript be conserved?',
      'What other manuscripts are comparable?',
    ],
    'jambai-tamil-brahmi': [
      'What does this inscription say?',
      'How do we date Tamil Brahmi inscriptions?',
      'Who commissioned this inscription?',
      'What was the Sangam period?',
      'How is Tamil Brahmi different from Ashokan Brahmi?',
      'What conservation is needed for stone inscriptions?',
    ],
    'arthashastra-grantha': [
      'What text is written here?',
      'What is the Arthashastra about?',
      'Tell me about the Grantha script',
      'How are palm-leaf manuscripts preserved?',
      'Who was Kautilya?',
      'Is this from the Thanjavur collection?',
    ],
    'ethiopic-geez': [
      'What does this liturgical text say?',
      'How does the Ethiopic Fidel script work?',
      'When was this manuscript written?',
      'Tell me about the Ethiopian Orthodox Church',
      'How is vellum different from paper?',
      'What conservation is needed here?',
    ],
    'sharada-birchbark': [
      'What philosophy does this text discuss?',
      'Tell me about the Sharada script',
      'How old is this birch-bark manuscript?',
      'What is Kashmir Shaivism?',
      'How do we preserve birch-bark manuscripts?',
      'How does Sharada relate to Gurmukhi?',
    ],
    'preashokan-tamil-brahmi': [
      'What does this inscription say?',
      'Is this really older than Ashoka?',
      'What did Harry Falk say about this?',
      'What is the debate about Brahmi origins?',
      'How was this inscription dated?',
      'What are Megalithic graffiti symbols?',
    ],
  };

  const pool = suggestions[sampleId] || [];
  // Return 3 random suggestions
  return pool.sort(() => Math.random() - 0.5).slice(0, 3);
}



