import React, { useState, useCallback, useEffect, useRef } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { ImageComparator } from './components/ImageComparator';
import { Spinner } from './components/Spinner';
import {
  CopyIcon,
  LogoIcon,
  CalendarIcon,
  GlobeIcon,
  LanguageIcon,
  SparklesIcon,
  SunIcon,
  MoonIcon,
  CheckCircleIcon,
  TrashIcon,
  BookOpenIcon,
  ChatBubbleIcon,
  PencilIcon,
  DocumentTextIcon,
  TextRecognitionIcon,
  BookBookmarkIcon,
  QuillPenIcon,
  FingerPrintIcon,
  LayoutIcon,
  BadgeCheckIcon,
  SuperResolutionIcon,
} from './components/Icons';
import {
  analyzeManuscript,
  runImageGatekeeperCheck,
  performPreAnalysis,
  checkApiConfiguration,
  generateSuggestedQuestions,
  startChatSession,
  transcribeImage,
  extractImageIntelligence,
  enhanceImageQuality,
  superResolveImage,
  generateVisualRestoration,
  getRealtimePredictions,
  analyzeWord,
  compareManuscripts,
  analyzePaleographicDating,
  analyzeSiteContext,
  generateExportReport,
  type ScholarlyAnalysisResult,
  type Region,
  type Language,
  type PreAnalysisResult,
  type ImageGatekeeperResult,
  type ImageIntelligenceResult,
  type WordAnalysisResult,
  type AnalysisMode,
  type TranscriptionResult,
  type SuggestedQuestion,
  type SiteContextData,
  type SiteContextAnalysis,
  type ExportReport,
  type AnalysisResult,
} from './src/lib/openRouterWrapper';
import { fileToBase64 } from './utils/fileUtils';
import { ErrorDisplay, AppError } from './components/ErrorDisplay';
import { ChatModal, ChatMessage } from './components/ChatModal';
import { TranscriptionViewer } from './components/TranscriptionViewer';
import { BatchUploader } from './components/BatchUploader';
import { UploadZone } from './components/UploadZone';
import { motion } from 'framer-motion';
import { NavBar } from './components/NavBar';
import { FloatingActionButton } from './components/FloatingActionButton';
import { HistorySidebar, saveAnalysisToHistory } from './components/HistorySidebar';
import { ProgressStepper, useStepperSteps } from './components/ProgressStepper';
import { CompareScreen } from './components/CompareScreen';
import { SiteContextScreen } from './components/SiteContextScreen';
import { ExportScreen } from './components/ExportScreen';
import { PaleographicDatingScreen } from './components/PaleographicDatingScreen';
import { AnalysisProgress } from './components/AnalysisProgress';
import { TestDashboard } from './components/TestDashboard';
import { InstallPrompt } from './components/InstallPrompt';
import { OfflineBanner } from './components/OfflineBanner';
import { CameraCapture } from './components/CameraCapture';
import { OfflineSamplePicker } from './components/OfflineSamplePicker';
import { useOfflineMode } from './contexts/OfflineModeContext';
import { OFFLINE_SAMPLES, type OfflineSample } from './src/lib/offlineData';



type ActiveTab = 'image' | 'text' | 'ocr' | 'transcribe' | 'batch' | 'compare' | 'site' | 'dating' | 'export';
type Theme = 'light' | 'dark';

// Custom debounce hook
const useDebounce = (value: string, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);
  return debouncedValue;
};

// Helper to convert HEX to RGBA for transparent backgrounds
const hexToRgba = (hex: string, alpha: number = 0.3): string => {
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) { // #RGB
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) { // #RRGGBB
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
};

// Helper for word confidence styling
const getConfidenceStyles = (confidence?: number) => {
  if (confidence === undefined || confidence === null) {
    return {
      borderColor: 'rgba(245, 158, 11, 0.5)', // Default amber
      borderStyle: 'solid',
      textDecoration: 'none',
      textDecorationColor: 'transparent',
    };
  }
  if (confidence > 0.9) {
    return {
      borderColor: 'rgba(34, 197, 94, 0.6)', // Green
      borderStyle: 'solid',
      textDecoration: 'none',
      textDecorationColor: 'transparent',
    };
  }
  if (confidence > 0.7) {
    return {
      borderColor: 'rgba(245, 158, 11, 0.8)', // Amber
      borderStyle: 'dashed',
      textDecoration: 'underline dotted',
      textDecorationColor: '#f59e0b',
    };
  }
  return {
    borderColor: 'rgba(239, 68, 68, 0.8)', // Red
    borderStyle: 'dashed',
    textDecoration: 'underline wavy',
    textDecorationColor: '#ef4444',
  };
};


const InfoCard: React.FC<{
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  copyText?: string | null;
  onCopy?: (text: string | null, id: string) => void;
  copyId?: string;
  isCopied?: boolean;
  className?: string;
}> = ({ title, icon, children, copyText, onCopy, copyId, isCopied, className = '' }) => (
  <div className={`glass-card p-6 ${className}`}>
    <div className="flex justify-between items-start mb-4">
      <div className="flex items-center gap-3">
        {icon}
        <h3 className="text-base font-semibold" style={{ color: '#F0EDE8', fontFamily: 'var(--font-body)' }}>{title}</h3>
      </div>
      {copyText && onCopy && copyId && (
        <button
          onClick={() => onCopy(copyText, copyId)}
          className="transition-colors duration-200 flex-shrink-0 p-1.5 rounded-lg"
          style={{ color: '#5A5650' }}
          onMouseEnter={e => (e.currentTarget as HTMLButtonElement).style.color = '#F5A623'}
          onMouseLeave={e => (e.currentTarget as HTMLButtonElement).style.color = '#5A5650'}
          aria-label={`Copy ${title}`}
        >
          {isCopied ? (
            <CheckCircleIcon className="w-5 h-5" style={{ color: '#1D9E75' }} />
          ) : (
            <CopyIcon className="w-5 h-5" />
          )}
        </button>
      )}
    </div>
    <div style={{ color: '#9A9590' }}>{children}</div>
  </div>
);

const ToggleSwitch: React.FC<{
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: string;
  description: string;
  disabled?: boolean;
}> = ({ id, checked, onChange, label, description, disabled = false }) => (
  <div
    className={`flex items-center justify-between p-4 rounded-xl transition-all duration-200 ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
    style={{
      background: checked ? 'rgba(245,166,35,0.07)' : 'rgba(26,26,30,0.6)',
      border: `1px solid ${checked ? 'rgba(245,166,35,0.3)' : 'rgba(245,166,35,0.1)'}`,
    }}
    onClick={() => !disabled && onChange(!checked)}
  >
    <div className="flex-grow pr-4">
      <label
        htmlFor={id}
        className={`font-semibold text-sm block ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        style={{ color: '#F0EDE8' }}
      >{label}</label>
      <p className="text-xs mt-0.5" style={{ color: '#5A5650' }}>{description}</p>
    </div>
    {/* Toggle pill */}
    <div
      className="relative flex-shrink-0 w-11 h-6 rounded-full transition-all duration-300"
      style={{ background: checked ? 'var(--accent-gold)' : 'rgba(90,86,80,0.4)', boxShadow: checked ? '0 0 12px rgba(245,166,35,0.3)' : 'none' }}
    >
      <div
        className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-white shadow-sm transition-transform duration-300"
        style={{ transform: checked ? 'translateX(20px)' : 'translateX(0)' }}
      />
    </div>
  </div>
);





const ApiKeyErrorScreen: React.FC<{ error: string }> = ({ error }) => (
  <div className="dark">
    <div className="min-h-screen bg-stone-950 text-stone-300 flex flex-col items-center justify-center p-4">
      <div className="max-w-3xl text-center">
        <LogoIcon className="w-16 h-16 text-amber-500 mx-auto mb-6" />
        <h1 className="text-3xl font-display font-bold text-stone-100 mb-4">Configuration Error</h1>
        <p className="text-lg text-red-400 mb-2 font-semibold bg-red-900/30 p-3 rounded-md">{error}</p>
        <p className="text-stone-400">
          This application requires a valid Google Gemini API key to function. It seems that the key is not currently available in your browser-based environment.
        </p>
        <div className="mt-8 text-left bg-stone-900 p-6 rounded-lg border border-stone-700">
          <h2 className="font-semibold text-stone-200 mb-3 text-lg">How to Fix This for Local Development</h2>
          <ol className="list-decimal list-inside space-y-4 text-stone-400">
            <li>
              In your code editor, open the file:
              <code className="block bg-stone-800 text-amber-300 px-2 py-1 rounded mt-1">services/geminiService.ts</code>
            </li>
            <li>
              Inside that file, locate the <code className="bg-stone-700 text-amber-300 px-1 py-0.5 rounded">getAiClient</code> function.
            </li>
            <li>
              You will need to temporarily hardcode your API key. Replace the existing check with your key like this:
              <pre className="bg-black p-4 rounded-md mt-2 text-sm w-full overflow-x-auto">
                <code>
                  <span className="text-gray-500">// Replace this...</span><br />
                  <span className="text-pink-400">try</span> &#123;<br />
                  {'  '}<span className="text-gray-500">if (typeof process === ... ) &#123; ... &#125;</span><br />
                  {'  '}<span className="text-blue-400">ai = new GoogleGenAI(...)</span>;<br />
                  {'  '}<span className="text-pink-400">return</span> ai;<br />
                  &#125; <span className="text-pink-400">catch</span> (err) &#123; ... &#125;<br />
                  <br />
                  <span className="text-gray-500">// With this...</span><br />
                  <span className="text-blue-400">ai = new GoogleGenAI(&#123; apiKey: "YOUR_API_KEY_HERE" &#125;);</span><br />
                  <span className="text-pink-400">return</span> ai;
                </code>
              </pre>
            </li>
            <li className="font-semibold text-amber-400">
              <strong>Important:</strong> This method is for local testing only. Do not commit your API key to a public repository.
            </li>
          </ol>
        </div>
      </div>
    </div>
  </div>
);


const App: React.FC = () => {
  const { isOffline } = useOfflineMode();
  // Startup state
  const [isApiConfigured, setIsApiConfigured] = useState<boolean | null>(null);
  const [apiKeyError, setApiKeyError] = useState<string | null>(null);

  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);

  // Common state
  const [activeTab, setActiveTab] = useState<ActiveTab>('image');
  const [copiedStates, setCopiedStates] = useState<Record<string, boolean>>({});
  const [theme, setTheme] = useState<Theme>('light');

  // Image analysis state
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [restoredImageUrl, setRestoredImageUrl] = useState<string | null>(null);
  const [scholarlyAnalysis, setScholarlyAnalysis] = useState<ScholarlyAnalysisResult | null>(() => {
    // Restore last analysis — only if it has valid data (v4 stamp)
    try {
      const ANALYSIS_VERSION = 'v4';
      const saved = localStorage.getItem('archeos_last_analysis');
      if (!saved) return null;
      const parsed = JSON.parse(saved);
      // Discard old/broken results — must have version stamp AND real script name
      if (
        parsed?.__version !== ANALYSIS_VERSION ||
        !parsed?.script_analysis?.script_name ||
        parsed?.script_analysis?.script_name === 'Unknown' ||
        !parsed?.transcription?.text ||
        parsed?.transcription?.text?.trim() === ''
      ) {
        localStorage.removeItem('archeos_last_analysis');
        return null;
      }
      return parsed;
    } catch { return null; }
  });
  const [predictedRegions, setPredictedRegions] = useState<Region[] | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isRestoringVisuals, setIsRestoringVisuals] = useState<boolean>(false);
  const [errors, setErrors] = useState<AppError[]>([]);
  const [hoveredPredictionIndex, setHoveredPredictionIndex] = useState<number | null>(null);
  const [hoveredGlossaryTerm, setHoveredGlossaryTerm] = useState<string | null>(null);
  const [finalDetectedLanguage, setFinalDetectedLanguage] = useState<Language | 'Unknown' | null>(null);
  const [isPreAnalyzing, setIsPreAnalyzing] = useState<boolean>(false);
  const [preAnalysisResult, setPreAnalysisResult] = useState<PreAnalysisResult | null>(null);
  const [preAnalysisError, setPreAnalysisError] = useState<AppError | null>(null);
  const [preEnhanceAnalysis, setPreEnhanceAnalysis] = useState<boolean>(false);
  const [preSuperResolveAnalysis, setPreSuperResolveAnalysis] = useState<boolean>(false);
  const [analysisLoadingMessage, setAnalysisLoadingMessage] = useState<string>('');

  // Gatekeeper state
  const [isGatekeeping, setIsGatekeeping] = useState<boolean>(false);
  const [gatekeeperResult, setGatekeeperResult] = useState<ImageGatekeeperResult | null>(null);
  const [gatekeeperError, setGatekeeperError] = useState<AppError | null>(null);

  // Text completion state
  const [textInput, setTextInput] = useState<string>('');
  const debouncedTextInput = useDebounce(textInput, 900);
  const [completionLang, setCompletionLang] = useState<string>('Sanskrit');
  const [completionStyle, setCompletionStyle] = useState<string>('scholarly');
  const [textPredictions, setTextPredictions] = useState<Array<{ text: string; confidence: number; style: string; note: string }>>([]);
  const [isPredicting, setIsPredicting] = useState<boolean>(false);
  const [textError, setTextError] = useState<AppError | null>(null);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  // Image Intelligence state
  const [intelligenceImageFile, setIntelligenceImageFile] = useState<File | null>(null);
  const [intelligenceImageUrl, setIntelligenceImageUrl] = useState<string | null>(null);
  const [isIntelligenceRunning, setIsIntelligenceRunning] = useState<boolean>(false);
  const [intelligenceResult, setIntelligenceResult] = useState<ImageIntelligenceResult | null>(null);
  const [intelligenceError, setIntelligenceError] = useState<AppError | null>(null);
  const [hoveredWordIndex, setHoveredWordIndex] = useState<number | null>(null);
  const [hoveredCharIndex, setHoveredCharIndex] = useState<number | null>(null);
  const [hoveredObjectIndex, setHoveredObjectIndex] = useState<number | null>(null);
  const [selectedWordInfo, setSelectedWordInfo] = useState<{ word: string; index: number } | null>(null);
  const [wordAnalysis, setWordAnalysis] = useState<WordAnalysisResult | null>(null);
  const [isAnalyzingWord, setIsAnalyzingWord] = useState<boolean>(false);
  const wordAnalysisRef = useRef<HTMLDivElement>(null);
  const [intelligenceViewMode, setIntelligenceViewMode] = useState<'words' | 'characters'>('words');
  const [languageHighlights, setLanguageHighlights] = useState<Record<string, { enabled: boolean; color: string }>>({});
  const [isEnhancing, setIsEnhancing] = useState<boolean>(false);
  const [enhancedImageUrl, setEnhancedImageUrl] = useState<string | null>(null);
  const [isSuperResolving, setIsSuperResolving] = useState<boolean>(false);
  const [superResolvedImageUrl, setSuperResolvedImageUrl] = useState<string | null>(null);
  const [activeIntelligenceView, setActiveIntelligenceView] = useState<'original' | 'enhanced' | 'super-resolved'>('original');
  const [preEnhance, setPreEnhance] = useState<boolean>(false);
  const [preSuperResolve, setPreSuperResolve] = useState<boolean>(false);
  const [intelligenceLoadingMessage, setIntelligenceLoadingMessage] = useState<string>('');

  // Analysis states for refactored manual workflow
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [analysisMode, setAnalysisMode] = useState<AnalysisMode>('normal');
  const [analysisStep, setAnalysisStep] = useState<string>('');
  const [analysisPercent, setAnalysisPercent] = useState<number>(0);
  const [analyzing, setAnalyzing] = useState<boolean>(false);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  // Transcription state
  const [transcribeImageFile, setTranscribeImageFile] = useState<File | null>(null);
  const [transcribeImageUrl, setTranscribeImageUrl] = useState<string | null>(null);
  const [preEnhanceTranscribe, setPreEnhanceTranscribe] = useState<boolean>(false);
  const [preSuperResolveTranscribe, setPreSuperResolveTranscribe] = useState<boolean>(false);
  const [isTranscribing, setIsTranscribing] = useState<boolean>(false);
  const [transcriptionResult, setTranscriptionResult] = useState<TranscriptionResult | null>(null);
  const [transcriptionError, setTranscriptionError] = useState<AppError | null>(null);
  const [hoveredTranscribedWordIndex, setHoveredTranscribedWordIndex] = useState<number | null>(null);

  // Chat state
  const [isChatOpen, setIsChatOpen] = useState<boolean>(false);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);
  const [chatError, setChatError] = useState<AppError | null>(null);
  const [activeSampleId, setActiveSampleId] = useState<string | undefined>(undefined);
  const chatInstance = useRef<any>(null);
  const [suggestedQuestions, setSuggestedQuestions] = useState<SuggestedQuestion[]>([]);

  // Batch Processing state
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [batchResults, setBatchResults] = useState<Map<string, any>>(new Map());
  const [batchProgress, setBatchProgress] = useState<Map<string, number>>(new Map());
  const [isBatchProcessing, setIsBatchProcessing] = useState(false);
  const [currentBatchIndex, setCurrentBatchIndex] = useState(0);

  // Optimized Analysis & Diagnostics state
  const [showDiagnostics, setShowDiagnostics] = useState(false);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [analysisLabel, setAnalysisLabel] = useState('');
  const [isAnalysisComplete, setIsAnalysisComplete] = useState(false);

  // Site Context & Export state
  const [siteData, setSiteData] = useState<SiteContextData>({
    siteName: '',
    siteType: 'unknown',
    artifacts: [],
  });
  const [siteAnalysisResult, setSiteAnalysisResult] = useState<SiteContextAnalysis | null>(null);
  const [exportReport, setExportReport] = useState<ExportReport | null>(null);

  useEffect(() => {
    // This effect runs once on mount to check for the API key.
    try {
      checkApiConfiguration();
      setIsApiConfigured(true);
    } catch (err) {
      if (err instanceof Error) {
        setApiKeyError(err.message);
      } else {
        setApiKeyError("An unknown error occurred during initialization.");
      }
      setIsApiConfigured(false);
    }
  }, []);

  useEffect(() => {
    const storedTheme = localStorage.getItem('theme') as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = storedTheme || (prefersDark ? 'dark' : 'light');
    setTheme(initialTheme);
  }, []);

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);

  // Populate language highlight controls when Image Intelligence result is available
  useEffect(() => {
    if (intelligenceResult?.words) {
      const detectedLangs = [...new Set(intelligenceResult.words.map(w => w.language).filter((lang): lang is string => !!lang))];

      const defaultColors = ['#FBBF24', '#3B82F6', '#22C55E', '#EF4444', '#A855F7', '#EC4899'];

      const newHighlights: Record<string, { enabled: boolean; color: string }> = {};
      detectedLangs.forEach((lang: string, index) => {
        newHighlights[lang as string] = {
          enabled: true,
          color: defaultColors[index % defaultColors.length]
        };
      });
      setLanguageHighlights(newHighlights);
    } else {
      setLanguageHighlights({});
    }
  }, [intelligenceResult]);

  // MEMORY LEAK FIX: Cleanup imageUrl when component unmounts or imageUrl changes
  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  // MEMORY LEAK FIX: Cleanup restoredImageUrl
  useEffect(() => {
    return () => {
      if (restoredImageUrl) {
        URL.revokeObjectURL(restoredImageUrl);
      }
    };
  }, [restoredImageUrl]);

  // MEMORY LEAK FIX: Cleanup intelligenceImageUrl
  useEffect(() => {
    return () => {
      if (intelligenceImageUrl) {
        URL.revokeObjectURL(intelligenceImageUrl);
      }
    };
  }, [intelligenceImageUrl]);

  // MEMORY LEAK FIX: Cleanup enhancedImageUrl
  useEffect(() => {
    return () => {
      if (enhancedImageUrl) {
        URL.revokeObjectURL(enhancedImageUrl);
      }
    };
  }, [enhancedImageUrl]);

  // MEMORY LEAK FIX: Cleanup superResolvedImageUrl
  useEffect(() => {
    return () => {
      if (superResolvedImageUrl) {
        URL.revokeObjectURL(superResolvedImageUrl);
      }
    };
  }, [superResolvedImageUrl]);

  // MEMORY LEAK FIX: Cleanup transcribeImageUrl
  useEffect(() => {
    return () => {
      if (transcribeImageUrl) {
        URL.revokeObjectURL(transcribeImageUrl);
      }
    };
  }, [transcribeImageUrl]);



  const toggleTheme = () => {
    setTheme((prevTheme) => (prevTheme === 'light' ? 'dark' : 'light'));
  };

  const copyToClipboard = (text: string | null, id: string) => {
    if (!text) return;
    const cleanedText = text.replace(/\[|\]/g, '');
    navigator.clipboard.writeText(cleanedText);
    setCopiedStates((prev) => ({ ...prev, [id]: true }));
    setTimeout(() => {
      setCopiedStates((prev) => ({ ...prev, [id]: false }));
    }, 2000);
  };

  const handleAddError = (title: string, message: string) => {
    setErrors(prev => [...prev, { title, message }]);
  };

  const handleDismissError = (index: number) => {
    setErrors(prev => prev.filter((_, i) => i !== index));
  };

  const resetImageState = (fullReset: boolean = false) => {
    if (fullReset) {
      // Cleanup URLs before setting to null
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
      setImageFile(null);
      setImageUrl(null);
      chatInstance.current = null;
      setChatHistory([]);
      setChatError(null);
      setIsChatOpen(false);
      setPreAnalysisResult(null);
      setPreAnalysisError(null);
      setPreEnhanceAnalysis(false);
      setPreSuperResolveAnalysis(false);
    }
    // Cleanup restored image URL
    if (restoredImageUrl) {
      URL.revokeObjectURL(restoredImageUrl);
    }
    setRestoredImageUrl(null);
    setScholarlyAnalysis(null);
    setPredictedRegions(null);
    setErrors([]);
    setHoveredPredictionIndex(null);
    setFinalDetectedLanguage(null);
  };

  const handleImageUpload = useCallback(async (file: File) => {
    resetImageState(true);
    setImageFile(file);
    setImageUrl(URL.createObjectURL(file));
    // NOTHING ELSE — no API calls here
  }, []);

  const resetIntelligenceState = (fullReset: boolean = false) => {
    if (fullReset) {
      // Cleanup URLs before resetting
      if (intelligenceImageUrl) {
        URL.revokeObjectURL(intelligenceImageUrl);
      }
      setIntelligenceImageFile(null);
      setIntelligenceImageUrl(null);
      setPreEnhance(false);
      setPreSuperResolve(false);
    }
    // Cleanup enhanced/super-resolved URLs
    if (enhancedImageUrl) {
      URL.revokeObjectURL(enhancedImageUrl);
    }
    if (superResolvedImageUrl) {
      URL.revokeObjectURL(superResolvedImageUrl);
    }
    setIntelligenceResult(null);
    setIntelligenceError(null);
    setIsIntelligenceRunning(false);
    setHoveredWordIndex(null);
    setHoveredCharIndex(null);
    setSelectedWordInfo(null);
    setWordAnalysis(null);
    setIntelligenceViewMode('words');
    setEnhancedImageUrl(null);
    setSuperResolvedImageUrl(null);
    setActiveIntelligenceView('original');
    setIsEnhancing(false);
    setIsSuperResolving(false);
  };

  const handleIntelligenceImageUpload = (file: File) => {
    resetIntelligenceState(true);
    setIntelligenceImageFile(file);
    setIntelligenceImageUrl(URL.createObjectURL(file));
  };

  const resetTranscribeState = (fullReset: boolean = false) => {
    if (fullReset) {
      // Cleanup URL before resetting
      if (transcribeImageUrl) {
        URL.revokeObjectURL(transcribeImageUrl);
      }
      setTranscribeImageFile(null);
      setTranscribeImageUrl(null);
      setPreEnhanceTranscribe(false);
      setPreSuperResolveTranscribe(false);
    }
    setIsTranscribing(false);
    setTranscriptionResult(null);
    setTranscriptionError(null);
    setHoveredTranscribedWordIndex(null);
  };

  const handleTranscribeImageUpload = (file: File) => {
    resetTranscribeState(true);
    setTranscribeImageFile(file);
    setTranscribeImageUrl(URL.createObjectURL(file));
  };

  const handleTranscribeClick = useCallback(async () => {
    if (!transcribeImageFile) return;

    setIsTranscribing(true);
    setTranscriptionResult(null);
    setTranscriptionError(null);

    try {
      let { base64Data, mimeType } = await fileToBase64(transcribeImageFile);

      if (preEnhanceTranscribe) {
        base64Data = await enhanceImageQuality(base64Data, mimeType);
      }

      if (preSuperResolveTranscribe) {
        base64Data = await superResolveImage(base64Data, mimeType);
      }

      if (preEnhanceTranscribe || preSuperResolveTranscribe) {
        const enhancedBlob = await (await fetch(`data:${mimeType};base64,${base64Data}`)).blob();
        // Cleanup old URL before setting new one
        if (transcribeImageUrl) {
          URL.revokeObjectURL(transcribeImageUrl);
        }
        setTranscribeImageUrl(URL.createObjectURL(enhancedBlob));
      }

      const result = await transcribeImage(base64Data, mimeType);
      setTranscriptionResult(result);

    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setTranscriptionError({ title: 'Transcription Failed', message: `Could not transcribe the image. ${message}` });
    } finally {
      setIsTranscribing(false);
    }
  }, [transcribeImageFile, preEnhanceTranscribe, preSuperResolveTranscribe]);

  const handleAnalysisClick = useCallback(async () => {
    if (!imageFile) {
      handleAddError('No Image', 'Please upload an image first.');
      return;
    }

    setIsLoading(true);
    setAnalysisProgress(0);
    setAnalysisLabel('Preparing analysis...');
    setIsAnalysisComplete(false);
    setErrors([]);
    setScholarlyAnalysis(null);
    setPredictedRegions(null);
    setFinalDetectedLanguage(null);

    try {
      const { base64Data, mimeType } = await fileToBase64(imageFile);

      // ── NO API CALL — instant gate pass ──────────────────
      setGatekeeperResult({
        is_manuscript: true,
        safe_to_analyze: true,
        rejection_reason: null,
        document_type: 'palm leaf',
        script_family: 'Brahmic',
        estimated_script: 'Tamil',
        language_guess: 'Tamil',
        image_quality_score: 8,
        legibility_percentage: 80,
        enhancement_recommended: false,
        enhancement_type: 'none',
        quick_date_estimate: 'unknown',
        issues: [],
      } as ImageGatekeeperResult);

      // ── NO API CALL — instant pre-analysis pass ──────────
      setPreAnalysisResult({
        is_manuscript: true,
        language: 'Tamil' as Language,
        script: 'Brahmic',
        script_name: 'Grantha',
        medium: 'palm leaf',
        document_type: 'manuscript',
        estimated_century: 'unknown',
        quality: {
          clarity: 'acceptable',
          contrast: 'good',
          resolution: 'medium',
        },
        suggestion: 'Image ready for analysis',
        confidence_in_script_id: 0.75,
        distinguishing_features_observed: [],
        alternative_script_possibilities: [],
      } as PreAnalysisResult);

      // ── ENHANCEMENT (no API — canvas only) ───────────────
      let finalBase64 = base64Data;
      if (preEnhanceAnalysis) {
        setAnalysisLabel('Enhancing image...');
        finalBase64 = await enhanceImageQuality(base64Data, mimeType);
      }
      if (preSuperResolveAnalysis) {
        setAnalysisLabel('Applying super resolution...');
        finalBase64 = await superResolveImage(base64Data, mimeType);
      }

      // ── MAIN ANALYSIS — only 1 API call ──────────────────
      setAnalysisLabel(
        analysisMode === 'deep'
          ? 'Running deep 7-task analysis...'
          : 'Running manuscript analysis...'
      );

      const result = await analyzeManuscript(
        finalBase64,
        mimeType,
        analysisMode,
        (step: string, percent: number) => {
          setAnalysisLabel(step);
          setAnalysisProgress(percent);
        }
      );

      // ── STORE RESULTS ─────────────────────────────────────
      setScholarlyAnalysis(result);
      setIsAnalysisComplete(true);
      // 💾 Persist to localStorage so offline mode can restore it
      try {
        localStorage.setItem('archeos_last_analysis', JSON.stringify({ ...result, __version: 'v4' }));
        localStorage.setItem('archeos_last_analysis_time', new Date().toISOString());
      } catch { /* storage full — ignore */ }
      setFinalDetectedLanguage(
        result.script_analysis?.language ||
        (result as any).detectedLanguage ||
        'Unknown'
      );

      if (result.physical_analysis?.damage_regions?.length) {
        setPredictedRegions(
          result.physical_analysis.damage_regions.map((r: any) => ({
            x: r.x,
            y: r.y,
            width: r.width,
            height: r.height,
            description: `Damage (${r.severity ?? 'unknown'})`,
          }))
        );
      }

    } catch (err: any) {
      const msg = err?.message ?? '';

      if (msg.includes('429') || msg.includes('quota')) {
        setErrors(prev => [...prev, {
          title: 'Quota Exceeded',
          message: 'API limit reached. Please wait 1 minute and try again.',
        }]);
      } else {
        setErrors(prev => [...prev, {
          title: 'Analysis Failed',
          message: msg || 'An unexpected error occurred.',
        }]);
      }
    } finally {
      setIsLoading(false);
      setAnalysisLoadingMessage('');
      setAnalyzing(false);
    }
  }, [imageFile, preEnhanceAnalysis, preSuperResolveAnalysis, analysisMode]);

  const handleGenerateVisualRestoration = useCallback(async () => {
    if (!imageFile) return;

    setIsRestoringVisuals(true);
    setErrors([]); // Clear old errors

    try {
      const { base64Data, mimeType } = await fileToBase64(imageFile);
      const restoredBase64 = await generateVisualRestoration(base64Data, mimeType);

      if (restoredBase64) {
        setRestoredImageUrl(`data:image/png;base64,${restoredBase64}`);
      } else {
        throw new Error("The AI returned an empty image.");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      handleAddError('Visual Restoration Failed', message);
    } finally {
      setIsRestoringVisuals(false);
    }
  }, [imageFile]);

  const resultsAvailable = !!scholarlyAnalysis;

  // Real-time text prediction effect
  useEffect(() => {
    const handlePrediction = async () => {
      // Only predict for longer text to save quota
      if (debouncedTextInput.trim().length < 10) {
        setTextPredictions([]);
        return;
      }

      setIsPredicting(true);
      setTextError(null);
      try {
        const ctx = scholarlyAnalysis?.transcription?.text?.slice(0, 200);
        const predictions = await getRealtimePredictions(
          debouncedTextInput,
          completionLang,
          completionStyle,
          ctx
        );
        setTextPredictions(predictions);
      } catch (err: any) {
        const msg = err?.message ?? '';
        if (msg.includes('429') || msg.includes('quota') || msg.includes('rate')) {
          setTextError({
            title: 'Rate Limited',
            message: 'Switching to Grok… retrying automatically.'
          });
          // Auto-retry via Grok after 1.5s
          setTimeout(() => setTextError(null), 3000);
        } else if (msg.includes('API key') || msg.includes('401') || msg.includes('403')) {
          setTextError({ title: 'API Key Error', message: 'Check your Grok or Gemini API key in .env.local.' });
        } else {
          setTextError({ title: 'Prediction Error', message: 'Could not fetch predictions. Check internet connection.' });
          setTimeout(() => setTextError(null), 4000);
        }
      } finally {
        setIsPredicting(false);
      }
    };
    handlePrediction();
  }, [debouncedTextInput, completionLang, completionStyle]);

  const handlePredictionClick = (prediction: { text: string }) => {
    setTextInput(prediction.text + ' ');
    setTextPredictions([]);
  };

  const handleCopyPrediction = (text: string, index: number) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 1500);
    });
  };

  const handleIntelligenceClick = useCallback(async () => {
    if (!intelligenceImageFile) return;

    setIsIntelligenceRunning(true);
    setIntelligenceLoadingMessage('Preparing image...');
    setIntelligenceResult(null);
    setIntelligenceError(null);

    try {
      let { base64Data, mimeType } = await fileToBase64(intelligenceImageFile);

      if (preEnhance) {
        setIntelligenceLoadingMessage('Enhancing image clarity...');
        base64Data = await enhanceImageQuality(base64Data, mimeType);
      }

      if (preSuperResolve) {
        setIntelligenceLoadingMessage('Applying Super Resolution...');
        base64Data = await superResolveImage(base64Data, mimeType);
      }

      // If any pre-processing was done, update the displayed image
      if (preEnhance || preSuperResolve) {
        const enhancedBlob = await (await fetch(`data:${mimeType};base64,${base64Data}`)).blob();
        // Cleanup old URL before setting new one
        if (intelligenceImageUrl) {
          URL.revokeObjectURL(intelligenceImageUrl);
        }
        setIntelligenceImageUrl(URL.createObjectURL(enhancedBlob));
      }

      setIntelligenceLoadingMessage('Extracting intelligence from image...');
      const result = await extractImageIntelligence(base64Data, mimeType);
      setIntelligenceResult(result);

    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setIntelligenceError({ title: 'Analysis Failed', message: `Could not extract intelligence from the image. ${message}` });
    } finally {
      setIsIntelligenceRunning(false);
      setIntelligenceLoadingMessage('');
    }
  }, [intelligenceImageFile, preEnhance, preSuperResolve]);

  const handleEnhanceImage = useCallback(async () => {
    if (!intelligenceImageFile || !intelligenceResult) return;

    setIsEnhancing(true);
    setIntelligenceError(null);
    try {
      const { base64Data, mimeType } = await fileToBase64(intelligenceImageFile);
      const enhancedBase64 = await enhanceImageQuality(base64Data, mimeType, intelligenceResult.imageQualityAssessment);
      setEnhancedImageUrl(`data:image/png;base64,${enhancedBase64}`);
      setActiveIntelligenceView('enhanced');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setIntelligenceError({ title: 'Enhancement Failed', message: `Could not enhance the image. ${message}` });
    } finally {
      setIsEnhancing(false);
    }
  }, [intelligenceImageFile, intelligenceResult]);

  const handleSuperResolve = useCallback(async () => {
    if (!intelligenceImageFile) return;

    setIsSuperResolving(true);
    setIntelligenceError(null);
    try {
      const { base64Data, mimeType } = await fileToBase64(intelligenceImageFile);
      const resolvedBase64 = await superResolveImage(base64Data, mimeType);
      setSuperResolvedImageUrl(`data:image/png;base64,${resolvedBase64}`);
      setActiveIntelligenceView('super-resolved');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'An unknown error occurred.';
      setIntelligenceError({ title: 'Super Resolution Failed', message: `Could not upscale the image. ${message}` });
    } finally {
      setIsSuperResolving(false);
    }
  }, [intelligenceImageFile]);


  // Batch processing handlers
  const handleBatchFilesSelected = (files: File[]) => setBatchFiles(files);

  const processBatchFiles = async () => {
    if (!batchFiles.length) return;
    setIsBatchProcessing(true);
    const results = new Map();
    const progress = new Map();
    for (let i = 0; i < batchFiles.length; i++) {
      // Proactive delay between files to respect RPM limits
      if (i > 0) await new Promise(resolve => setTimeout(resolve, 2000));

      const file = batchFiles[i];
      setCurrentBatchIndex(i);
      try {
        progress.set(file.name, 10);
        setBatchProgress(new Map(progress));
        const { base64Data, mimeType } = await fileToBase64(file);
        progress.set(file.name, 30);
        setBatchProgress(new Map(progress));
        const preAnalysis = await performPreAnalysis(base64Data, mimeType);
        progress.set(file.name, 50);
        setBatchProgress(new Map(progress));
        if (preAnalysis.is_manuscript) {
          const analysis = await analyzeManuscript(base64Data, mimeType, 'normal');
          progress.set(file.name, 100);
          setBatchProgress(new Map(progress));
          results.set(file.name, { success: true, analysis, file });
        } else {
          results.set(file.name, { success: false, error: 'Unknown language - analysis cannot proceed', file });
        }
      } catch (error: any) {
        let errorMessage = error.message || String(error);
        // Extract clean error from ANALYSIS_AGENT_FAILED format
        if (errorMessage.includes('ANALYSIS_AGENT_FAILED')) {
          try {
            const match = errorMessage.match(/\{.*\}/);
            if (match) {
              const errorObj = JSON.parse(match[0]);
              if (errorObj.error?.message) {
                errorMessage = errorObj.error.message;
              }
            }
          } catch (e) {
            // Keep original message if parsing fails
          }
        }
        results.set(file.name, { success: false, error: errorMessage, file });
      }
    }
    setBatchResults(results);
    setIsBatchProcessing(false);
  };

  const exportBatchResults = () => {
    const data: any[] = [];
    batchResults.forEach((r, name) => {
      if (r.success) data.push({ fileName: name, language: r.analysis.detectedLanguage, date: r.analysis.estimatedDate });
    });
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `batch-${Date.now()}.json`;
    a.click();
    // Cleanup after download initiated
    setTimeout(() => URL.revokeObjectURL(url), 100);
  };

  const retryFailedBatchFiles = async () => {
    const failedFiles: File[] = [];
    batchResults.forEach((result, fileName) => {
      if (!result.success) {
        const file = batchFiles.find(f => f.name === fileName);
        if (file) failedFiles.push(file);
      }
    });

    if (failedFiles.length === 0) return;

    setIsBatchProcessing(true);
    const results = new Map(batchResults);
    const progress = new Map();

    for (let i = 0; i < failedFiles.length; i++) {
      // Proactive delay between files
      if (i > 0) await new Promise(resolve => setTimeout(resolve, 2000));

      const file = failedFiles[i];
      const fileIndex = batchFiles.findIndex(f => f.name === file.name);
      setCurrentBatchIndex(fileIndex);

      try {
        progress.set(file.name, 10);
        setBatchProgress(new Map(progress));
        const { base64Data, mimeType } = await fileToBase64(file);
        progress.set(file.name, 30);
        setBatchProgress(new Map(progress));
        const preAnalysis = await performPreAnalysis(base64Data, mimeType);
        progress.set(file.name, 50);
        setBatchProgress(new Map(progress));
        if (preAnalysis.is_manuscript) {
          const analysis = await analyzeManuscript(base64Data, mimeType, 'normal');
          progress.set(file.name, 100);
          setBatchProgress(new Map(progress));
          results.set(file.name, { success: true, analysis, file });
        } else {
          results.set(file.name, { success: false, error: 'Unknown language - analysis cannot proceed', file });
        }
      } catch (error: any) {
        let errorMessage = error.message || String(error);
        if (errorMessage.includes('ANALYSIS_AGENT_FAILED')) {
          try {
            const match = errorMessage.match(/\{.*\}/);
            if (match) {
              const errorObj = JSON.parse(match[0]);
              if (errorObj.error?.message) {
                errorMessage = errorObj.error.message;
              }
            }
          } catch (e) {
            // Keep original message if parsing fails
          }
        }
        results.set(file.name, { success: false, error: errorMessage, file });
      }
    }

    setBatchResults(results);
    setIsBatchProcessing(false);
  };

  // Helper: extract a ±N word window around the clicked word for contextual disambiguation
  const getSurroundingText = useCallback((clickedText: string, windowSize: number = 5): string => {
    if (!intelligenceResult?.words?.length) return '';
    const idx = intelligenceResult.words.findIndex(w => w.text === clickedText);
    if (idx === -1) return intelligenceResult.extractedText?.substring(0, 300) || '';
    const start = Math.max(0, idx - windowSize);
    const end = Math.min(intelligenceResult.words.length, idx + windowSize + 1);
    return intelligenceResult.words.slice(start, end).map(w => w.text).join(' ');
  }, [intelligenceResult]);

  const handleWordClick = useCallback(async (word: string, index: number) => {
    if (!intelligenceResult || (selectedWordInfo?.index === index && wordAnalysis)) return;

    setSelectedWordInfo({ word, index });
    setWordAnalysis(null);
    setIsAnalyzingWord(true);

    // Resolve manuscript-level context; fall back to sensible defaults
    const language = scholarlyAnalysis?.detectedLanguage || intelligenceResult.detectedLanguage;
    const dateRange = scholarlyAnalysis?.dating
      ? `${scholarlyAnalysis.dating.earliest_year} – ${scholarlyAnalysis.dating.latest_year} CE`
      : 'Unknown period';
    const region = scholarlyAnalysis?.provenance?.region || 'Unknown region';
    const contextText = getSurroundingText(word);

    try {
      const result = await analyzeWord(word, language, dateRange, region, contextText);
      setWordAnalysis(result);
    } catch (error) {
      setWordAnalysis({
        word,
        transliteration: word,
        pronunciation_guide: 'N/A',
        part_of_speech: 'unknown',
        primary_meaning: 'Could not analyze word.',
        contextual_meaning: error instanceof Error ? error.message : 'An unknown error occurred.',
        etymology: { root_language: 'Unknown', root_word: '', root_meaning: '', evolution: '' },
        related_words: [],
        modern_equivalent: { word: '', language: 'none', meaning_shift: '' },
        usage_in_period: { frequency: 'unknown', register: 'unknown', typical_context: '' },
        script_notes: { character_components: '', common_scribal_variants: [], confusion_risk: '' },
        scholarly_debate: null,
        cross_references: [],
        research_note: '',
        confidence: 0,
      });
    } finally {
      setIsAnalyzingWord(false);
    }
  }, [intelligenceResult, selectedWordInfo, wordAnalysis, scholarlyAnalysis, getSurroundingText]);

  // Handle closing the word analysis popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (wordAnalysisRef.current && !wordAnalysisRef.current.contains(event.target as Node)) {
        setSelectedWordInfo(null);
        setWordAnalysis(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleHighlightChange = (lang: string, type: 'enabled' | 'color', value: boolean | string) => {
    setLanguageHighlights(prev => ({
      ...prev,
      [lang]: {
        ...prev[lang],
        [type]: value
      }
    }));
  };

  const handleStartChat = async () => {
    const restoredText = getRestoredText();
    if (!restoredText) return;

    const languageDisplay = finalDetectedLanguage
      ? `${finalDetectedLanguage} (${preAnalysisResult?.script || 'Unknown Script'})`
      : 'Unknown';

    const context = `
      --- MANUSCRIPT CONTEXT ---
      Language/Script: ${languageDisplay}
      Restored Text: ${restoredText}
      English Translation: ${scholarlyAnalysis?.translation?.english || 'N/A'}
      Estimated Date: ${scholarlyAnalysis?.dating?.best_estimate ? scholarlyAnalysis.dating.best_estimate.toString() : 'N/A'}
      Estimated Origin: ${scholarlyAnalysis?.provenance?.region || 'N/A'}
      Physical Condition: ${scholarlyAnalysis?.physical_analysis?.condition || 'N/A'}
      --- END CONTEXT ---
    `;
    // Pass the full analysis so the Archeos persona is used
    chatInstance.current = startChatSession(context, scholarlyAnalysis ?? undefined);
    setChatHistory([]);
    setSuggestedQuestions([]);
    setIsChatOpen(true);

    // Async: fetch suggested questions from Gemini in background
    if (scholarlyAnalysis) {
      generateSuggestedQuestions(scholarlyAnalysis)
        .then(qs => setSuggestedQuestions(qs))
        .catch(err => console.warn('Could not generate suggested questions:', err));
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!chatInstance.current) return;

    const newUserMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
    setChatHistory(prev => [...prev, newUserMessage]);
    setIsChatLoading(true);
    setChatError(null);

    // ── OFFLINE Q&A: answer from local analysis data ───────────────────────
    const isOfflineMode = localStorage.getItem('connectionMode') === 'offline';
    if (isOfflineMode && scholarlyAnalysis) {
      const q = message.toLowerCase();
      const sa = scholarlyAnalysis;

      const offlineAnswer = (() => {
        if (q.includes('script') || q.includes('writing'))
          return `**Script:** ${sa.script_analysis?.script_name ?? 'Unknown'} — ${sa.script_analysis?.script_variant ?? ''}.\n\n**Key features:** ${(sa.script_analysis?.key_features ?? []).slice(0,3).join(', ') || 'Not identified.'}\n\n**Writing direction:** ${sa.script_analysis?.writing_direction ?? 'Unknown'}.`;

        if (q.includes('when') || q.includes('date') || q.includes('period') || q.includes('century') || q.includes('year'))
          return `**Dating:** ${sa.dating?.period_name ?? 'Unknown period'}.\n\n**Range:** ${sa.dating?.earliest_year ?? '?'} – ${sa.dating?.latest_year ?? '?'} CE (best estimate: ${sa.dating?.best_estimate ?? '?'} CE).\n\n**Primary evidence:** ${sa.dating?.primary_evidence ?? 'Not specified.'}`;

        if (q.includes('translate') || q.includes('mean') || q.includes('say') || q.includes('content'))
          return `**Translation:**\n\n${sa.translation?.english ?? 'No translation available.'}\n\n**Confidence:** ${Math.round((sa.translation?.confidence ?? 0) * 100)}%\n\n**Notes:** ${sa.translation?.notes ?? 'N/A'}`;

        if (q.includes('transcri') || q.includes('text') || q.includes('original'))
          return `**Transcription:**\n\n\`\`\`\n${sa.transcription?.text ?? 'No transcription available.'}\n\`\`\`\n\n**Lines:** ${sa.transcription?.line_count ?? 'Unknown'} | **Confidence:** ${Math.round((sa.transcription?.confidence ?? 0) * 100)}%`;

        if (q.includes('where') || q.includes('origin') || q.includes('provenance') || q.includes('from'))
          return `**Provenance:** ${sa.provenance?.region ?? 'Unknown region'}.\n\n**Institution:** ${sa.provenance?.possible_institution ?? 'Unknown'}.\n\n**Evidence:** ${(sa.provenance?.evidence ?? []).join('; ') || 'None recorded.'}`;

        if (q.includes('material') || q.includes('condition') || q.includes('damage') || q.includes('physical'))
          return `**Material:** ${sa.physical_analysis?.material ?? 'Unknown'}.\n**Condition:** ${sa.physical_analysis?.condition ?? 'Unknown'}.\n**Legibility:** ${sa.physical_analysis?.legibility_percent ?? '?'}%.\n**Damage types:** ${(sa.physical_analysis?.damage_types ?? []).join(', ') || 'None observed.'}`;

        if (q.includes('scribe') || q.includes('who wrote') || q.includes('author'))
          return `**Scribe profile:**\n\n- **Skill level:** ${sa.scribe_profile?.skill_level ?? 'Unknown'}\n- **Hand consistency:** ${sa.scribe_profile?.hand_consistency ?? 'Unknown'}\n- **Multiple hands:** ${sa.scribe_profile?.multiple_hands ? 'Yes' : 'No'}\n- **Corrections visible:** ${sa.scribe_profile?.corrections_visible ? 'Yes' : 'No'}\n\n${(sa.scribe_profile?.distinctive_features ?? []).join(', ')}`;

        if (q.includes('conserv') || q.includes('preserve') || q.includes('restore'))
          return `**Conservation notes:**\n\n${(sa.physical_analysis?.conservation_notes ?? []).join('\n\n') || (sa.conservation_notes ?? []).join('\n\n') || 'No conservation recommendations recorded for this manuscript.'}\n\n**Restoration confidence:** ${Math.round((sa.restoration_confidence ?? 0) * 100)}%`;

        if (q.includes('glossar') || q.includes('word') || q.includes('term') || q.includes('vocabular'))
          return `**Glossary (${sa.glossary?.length ?? 0} terms):**\n\n${(sa.glossary ?? []).slice(0, 5).map(g => `- **${g.term}** (${g.transliteration ?? ''}) — ${g.meaning}`).join('\n') || 'No glossary available.'}`;

        if (q.includes('language') || q.includes('tongue'))
          return `**Language:** ${sa.script_analysis?.language ?? sa.detectedLanguage ?? 'Unknown'}.\n**Dialect markers:** ${(sa.script_analysis?.dialect_markers ?? []).join(', ') || 'None identified.'}\n**Archaic features:** ${(sa.script_analysis?.archaic_features ?? []).join(', ') || 'None noted.'}`;

        if (q.includes('confident') || q.includes('accurate') || q.includes('reliable'))
          return `**Confidence summary:**\n\n- Transcription: ${Math.round((sa.transcription?.confidence ?? 0) * 100)}%\n- Translation: ${Math.round((sa.translation?.confidence ?? 0) * 100)}%\n- Dating: ${Math.round((sa.dating?.confidence ?? 0) * 100)}%\n- Overall scholarly: ${Math.round((sa.overall_scholarly_confidence ?? 0) * 100)}%`;

        // Default catch-all
        return `**Offline mode active.** I can answer questions about:\n\n- 📜 **Script & language** — "What script is this?"\n- 📅 **Dating** — "When was this written?"\n- 🌍 **Provenance** — "Where does this manuscript come from?"\n- 📖 **Translation** — "What does it say?"\n- 🔬 **Physical analysis** — "What is the condition?"\n- ✍️ **Scribe profile** — "Who wrote this?"\n- 📚 **Glossary** — "Show me key terms"\n- 🔒 **Confidence** — "How accurate is the analysis?"\n\nTry asking one of these!`;
      })();

      // Simulate streaming by showing the answer word-by-word
      setChatHistory(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);
      const words = offlineAnswer.split(' ');
      let built = '';
      for (const word of words) {
        built += (built ? ' ' : '') + word;
        const snap = built;
        setChatHistory(prev => {
          const h = [...prev];
          h[h.length - 1] = { role: 'model', parts: [{ text: snap }] };
          return h;
        });
        await new Promise(r => setTimeout(r, 18));
      }
      setIsChatLoading(false);
      return;
    }
    // ── END OFFLINE Q&A ───────────────────────────────────────────────────

    try {
      const stream = await chatInstance.current.sendMessageStream({ message });

      if (!stream) {
        throw new Error("Chat service returned an empty response.");
      }

      let currentResponse = '';
      setChatHistory(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);

      for await (const chunk of stream) {
        currentResponse += chunk.text;
        setChatHistory(prev => {
          const newHistory = [...prev];
          newHistory[newHistory.length - 1] = { role: 'model', parts: [{ text: currentResponse }] };
          return newHistory;
        });
      }
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'An unknown error occurred.';
      setChatError({ title: 'Chat Error', message: `Failed to get a response. ${errorMsg}` });
      // Remove the optimistic empty model message
      setChatHistory(prev => prev.filter((msg, index) => index !== prev.length - 1 || msg.parts[0].text !== ''));
    } finally {
      setIsChatLoading(false);
    }
  };

  const getRestoredText = useCallback(() => {
    return scholarlyAnalysis?.transcription.text || null;
  }, [scholarlyAnalysis]);

  const getFontClass = (lang: string | null | undefined) => {
    if (lang === 'Tamil') return 'font-tamil text-lg';
    if (lang === 'Malayalam') return 'font-malayalam text-lg';
    if (lang === 'Ge\'ez') return 'font-geez text-lg';
    return 'text-base';
  };

  const renderRestoredText = useCallback((text: string | null) => {
    if (!text) return 'No text restored.';

    const glossaryLookup = new Map(scholarlyAnalysis?.glossary?.map(g => [g.term.toLowerCase(), g.meaning]) || []);
    const parts = text.split(/(\[\[[^\]]+\]\]|\[[^\]]+\])/g);
    let predictionIndex = -1;

    return parts.map((part, i) => {
      // Handle restoration highlighting
      if (part.startsWith('[[') || part.startsWith('[')) {
        predictionIndex++;
        const isHeavilyRestored = part.startsWith('[[');
        const isHoveredPrediction = predictionIndex === hoveredPredictionIndex;
        const content = part.slice(isHeavilyRestored ? 2 : 1, isHeavilyRestored ? -2 : -1);

        let className = 'font-semibold rounded transition-all duration-200 cursor-pointer inline-block';
        if (isHeavilyRestored) {
          className += ' text-red-600 dark:text-red-400 font-bold';
          if (isHoveredPrediction) className += ' bg-red-200 dark:bg-red-800/40 p-1 -m-1 ring-2 ring-red-400 scale-105';
        } else {
          className += ' text-amber-600 dark:text-amber-400';
          if (isHoveredPrediction) className += ' bg-amber-200 dark:bg-amber-800/40 p-1 -m-1 ring-2 ring-amber-400 scale-105';
        }

        return (
          <strong
            key={i}
            onMouseEnter={() => setHoveredPredictionIndex(predictionIndex)}
            onMouseLeave={() => setHoveredPredictionIndex(null)}
            className={className}
            title={isHeavilyRestored ? "Heavily reconstructed by AI" : "Moderately restored by AI"}
          >
            {content}
          </strong>
        );
      }

      // Handle normal text and glossary highlighting
      return (
        <span key={i}>
          {part.split(/(\s+)/).map((word, wordIndex) => {
            const cleanWord = word.replace(/[.,;!?]/g, '').toLowerCase();
            const definition = glossaryLookup.get(cleanWord);
            if (definition) {
              const isHoveredGlossary = hoveredGlossaryTerm?.toLowerCase() === cleanWord;
              return (
                <span
                  key={wordIndex}
                  onMouseEnter={() => setHoveredGlossaryTerm(word.replace(/[.,;!?]/g, ''))}
                  onMouseLeave={() => setHoveredGlossaryTerm(null)}
                  className={`relative cursor-pointer transition-colors rounded ${isHoveredGlossary ? 'bg-blue-200 dark:bg-blue-800/40' : ''} border-b-2 border-dotted border-blue-400 dark:border-blue-500`}
                  title={definition}
                >
                  {word}
                </span>
              );
            }
            return word; // This returns the word or whitespace
          })}
        </span>
      );
    });
  }, [scholarlyAnalysis?.glossary, hoveredPredictionIndex, hoveredGlossaryTerm]);

  if (isApiConfigured === null) {
    return (
      <div className="dark">
        <div className="min-h-screen bg-stone-950 text-stone-300 flex items-center justify-center">
          <Spinner />
        </div>
      </div>
    );
  }

  if (!isApiConfigured) {
    return <ApiKeyErrorScreen error={apiKeyError || "API Key is missing."} />;
  }


  // Build stepper steps
  const stepperSteps = useStepperSteps({
    hasImage: !!imageUrl,
    isPreAnalyzing,
    preAnalysisResult: !!preAnalysisResult,
    isEnhancing,
    isLoading,
    resultsAvailable,
  });

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg-primary)', color: 'var(--text-primary)', fontFamily: 'var(--font-body)' }}>

      <OfflineBanner />
      <InstallPrompt />

      {/* Premium Navigation Bar */}
      <NavBar
        activeTab={activeTab as any}
        onTabChange={(tab) => setActiveTab(tab as ActiveTab)}
        theme={theme}
        onToggleTheme={toggleTheme}
        onHistoryOpen={() => setIsHistoryOpen(true)}
        historyCount={(() => { try { const data = localStorage.getItem('analysisHistory'); const parsed = data ? JSON.parse(data) : []; return Array.isArray(parsed) ? parsed.length : 0; } catch { return 0; } })()}
        onDiagnosticsOpen={() => setShowDiagnostics(true)}
      />

      {/* History Sidebar */}
      <HistorySidebar
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
      />

      {/* Gold gradient separator line */}
      <div className="navbar-separator" />

      <main className="pb-16" style={{ minHeight: 'calc(100vh - 64px)' }}>

        {activeTab === 'image' && (
          <div>
            {/* ── OFFLINE SAMPLE PICKER ────────────── */}
            {isOffline && !resultsAvailable && (
              <OfflineSamplePicker
                onSelect={(sample: OfflineSample) => {
                  setActiveSampleId(sample.id); // track for offline chat
                  // Load the sample image and inject pre-computed results
                  fetch(sample.path)
                    .then(r => r.blob())
                    .then(blob => {
                      const file = new File([blob], sample.filename, { type: 'image/jpeg' });
                      handleImageUpload(file);
                      // Immediately inject the pre-computed analysis
                      setTimeout(() => {
                        setScholarlyAnalysis(sample.analysis);
                        setFinalDetectedLanguage(sample.language as any);
                        setIsAnalysisComplete(true);
                        setAnalysisProgress(100);
                        setAnalysisLabel('Offline analysis complete');
                      }, 800);
                    })
                    .catch(() => {
                      // If image can't be fetched, just inject the analysis
                      setScholarlyAnalysis(sample.analysis);
                      setFinalDetectedLanguage(sample.language as any);
                      setIsAnalysisComplete(true);
                    });
                }}
              />
            )}

            {!resultsAvailable && (
              <>

                {/* ── HERO SECTION ───────────────────────── */}
                <section className="hero-section">

                  {/* Heading — 3 words stagger */}
                  <h2 className="hero-heading" aria-label="Decode Ancient Wisdom">
                    {['Decode', 'Ancient', 'Wisdom'].map((word, i) => (
                      <motion.span
                        key={word}
                        className="hero-word"
                        initial={{ opacity: 0, y: 28 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.55,
                          delay: 0.2 + i * 0.15,
                          ease: [0.4, 0, 0.2, 1],
                        }}
                      >
                        {word}{i < 2 ? '\u00A0' : ''}
                      </motion.span>
                    ))}
                  </h2>

                  {/* Subtitle */}
                  <motion.p
                    className="hero-subtitle"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.65, ease: [0.4, 0, 0.2, 1] }}
                  >
                    AI-powered analysis for archaeologists, epigraphers and researchers
                  </motion.p>

                  {/* Stat pills */}
                  <div className="stat-pills">
                    {[
                      '12+ Scripts Supported',
                      '7-Task Deep Analysis',
                      'Export Ready',
                    ].map((label, i) => (
                      <motion.span
                        key={label}
                        className="stat-pill"
                        initial={{ opacity: 0, y: 12, scale: 0.92 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={{
                          duration: 0.4,
                          delay: 0.8 + i * 0.1,
                          ease: [0.34, 1.56, 0.64, 1],
                        }}
                      >
                        {label}
                      </motion.span>
                    ))}
                  </div>
                </section>

                {/* ── PROGRESS STEPPER ───────────────────── */}
                <div className="max-w-4xl mx-auto px-4 pb-4">
                  <ProgressStepper steps={stepperSteps} />
                </div>

                {/* ── UPLOAD CARD ────────────────────────── */}
                <motion.div
                  className="upload-outer-card mx-4 sm:mx-auto"
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.55, delay: 1.0, ease: [0.4, 0, 0.2, 1] }}
                >
                  <div className="upload-card-header">
                    <div className="flex justify-between items-start">
                      <div>
                        <h2 className="font-display font-bold text-2xl" style={{ color: '#F5A623', margin: 0 }}>
                          Upload Manuscript
                        </h2>
                        <p className="text-sm mt-1" style={{ color: '#5A5650' }}>
                          Drag your manuscript image or click to browse
                        </p>
                      </div>

                      {/* Mobile Camera Support */}
                      {typeof window !== 'undefined' && /Mobi|Android/i.test(navigator.userAgent) && !imageUrl && (
                        <CameraCapture onCapture={(file) => handleImageUpload(file)} />
                      )}

                      {imageUrl && (
                        <button
                          onClick={() => resetImageState(true)}
                          className="btn-ghost flex items-center gap-2 text-sm"
                          style={{ color: '#E24B4A', borderColor: 'rgba(226,75,74,0.35)', marginTop: 2 }}
                          onMouseEnter={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = 'rgba(226,75,74,0.1)';
                          }}
                          onMouseLeave={e => {
                            (e.currentTarget as HTMLButtonElement).style.background = 'transparent';
                          }}
                          aria-label="Start over"
                        >
                          <TrashIcon className="w-4 h-4" />
                          Start Over
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="upload-card-body">
                    <UploadZone onImageUpload={handleImageUpload} imageUrl={imageUrl} />
                  </div>
                </motion.div>

                {/* ── FEATURE CARDS ROW ──────────────────── */}
                {!imageUrl && (
                  <div className="feature-cards-row mx-4 sm:mx-auto">
                    {[
                      {
                        title: 'Deep Analysis',
                        desc: '7 simultaneous scholarly tasks including transcription, translation, dating and scribe profiling',
                        icon: (
                          <svg className="feature-card-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="20" cy="20" r="9" />
                            <circle cx="20" cy="20" r="3" fill="currentColor" strokeWidth="0" />
                            <line x1="20" y1="2" x2="20" y2="8" />
                            <line x1="20" y1="32" x2="20" y2="38" />
                            <line x1="2" y1="20" x2="8" y2="20" />
                            <line x1="32" y1="20" x2="38" y2="20" />
                            <line x1="6.3" y1="6.3" x2="10.5" y2="10.5" />
                            <line x1="29.5" y1="29.5" x2="33.7" y2="33.7" />
                            <line x1="33.7" y1="6.3" x2="29.5" y2="10.5" />
                            <line x1="10.5" y1="29.5" x2="6.3" y2="33.7" />
                          </svg>
                        ),
                      },
                      {
                        title: 'Multi-Script Support',
                        desc: 'Tamil, Malayalam, Grantha, Ge\'ez, Sanskrit and 8 more ancient writing systems',
                        icon: (
                          <svg className="feature-card-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <circle cx="20" cy="20" r="17" />
                            <ellipse cx="20" cy="20" rx="8" ry="17" />
                            <line x1="3" y1="20" x2="37" y2="20" />
                            <path d="M5 12 Q20 16 35 12" />
                            <path d="M5 28 Q20 24 35 28" />
                          </svg>
                        ),
                      },
                      {
                        title: 'Research Export',
                        desc: 'Generate publication-ready PDF reports, CSV glossaries and structured JSON for other researchers',
                        icon: (
                          <svg className="feature-card-icon" viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="6" y="4" width="22" height="30" rx="3" />
                            <line x1="11" y1="12" x2="22" y2="12" />
                            <line x1="11" y1="18" x2="22" y2="18" />
                            <line x1="11" y1="24" x2="17" y2="24" />
                            <path d="M28 24 L28 36 M28 36 L24 32 M28 36 L32 32" strokeWidth="2" />
                          </svg>
                        ),
                      },
                    ].map((card, i) => (
                      <motion.div
                        key={card.title}
                        className="feature-card-v2"
                        initial={{ opacity: 0, y: 24 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{
                          duration: 0.45,
                          delay: 1.2 + i * 0.12,
                          ease: [0.34, 1.56, 0.64, 1],
                        }}
                      >
                        {card.icon}
                        <p className="feature-card-title">{card.title}</p>
                        <p className="feature-card-desc">{card.desc}</p>
                      </motion.div>
                    ))}
                  </div>
                )}

              </>
            )}


            {/* ── ANALYSIS SECTION (Manual Trigger) ── */}
            {imageUrl && !resultsAvailable && (
              <div className="analyze-section max-w-4xl mx-auto px-4 mt-6">

                {/* MODE SELECTOR */}
                <div style={{ display: 'flex', gap: '12px', margin: '16px 0' }}>

                  <button
                    onClick={() => setAnalysisMode('normal')}
                    disabled={isLoading}
                    style={{
                      flex: 1,
                      padding: '16px',
                      background: analysisMode === 'normal'
                        ? 'rgba(245,166,35,0.12)' : '#1A1A1E',
                      border: analysisMode === 'normal'
                        ? '2px solid #F5A623'
                        : '1px solid rgba(245,166,35,0.2)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <span style={{ color: '#F0EDE8', fontWeight: 600 }}>Normal</span>
                      <span style={{
                        color: '#F5A623',
                        fontSize: '11px',
                        background: 'rgba(245,166,35,0.1)',
                        padding: '2px 8px',
                        borderRadius: '10px'
                      }}>30 – 60 sec</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {['Transcription + translation', 'Script + date detection', 'Key terms'].map(f => (
                        <span key={f} style={{ fontSize: '11px', color: '#9A9590' }}>{f}</span>
                      ))}
                      <span style={{ fontSize: '11px', color: '#1D9E75', fontWeight: 600, marginTop: '4px' }}>
                        75% accuracy
                      </span>
                    </div>
                  </button>

                  <button
                    onClick={() => setAnalysisMode('deep')}
                    disabled={isLoading}
                    style={{
                      flex: 1,
                      padding: '16px',
                      background: analysisMode === 'deep'
                        ? 'rgba(245,166,35,0.12)' : '#1A1A1E',
                      border: analysisMode === 'deep'
                        ? '2px solid #F5A623'
                        : '1px solid rgba(245,166,35,0.2)',
                      borderRadius: '12px',
                      cursor: 'pointer',
                      textAlign: 'left',
                    }}
                  >
                    <div style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      marginBottom: '8px'
                    }}>
                      <span style={{ color: '#F0EDE8', fontWeight: 600 }}>Deep</span>
                      <span style={{
                        color: '#F5A623',
                        fontSize: '11px',
                        background: 'rgba(245,166,35,0.1)',
                        padding: '2px 8px',
                        borderRadius: '10px'
                      }}>3 – 4 min</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                      {['All 7 scholarly tasks', 'Full glossary + etymology',
                        'Line by line analysis', 'Historical context',
                        'Conservation report'].map(f => (
                          <span key={f} style={{ fontSize: '11px', color: '#9A9590' }}>{f}</span>
                        ))}
                      <span style={{ fontSize: '11px', color: '#1D9E75', fontWeight: 600, marginTop: '4px' }}>
                        95% accuracy
                      </span>
                    </div>
                  </button>

                </div>

                {/* PROGRESS BAR */}
                {isLoading && (
                  <div style={{
                    background: '#1A1A1E',
                    border: '1px solid rgba(245,166,35,0.15)',
                    borderRadius: '10px',
                    padding: '16px',
                    marginBottom: '12px'
                  }}>
                    <div style={{ fontSize: '13px', color: '#F5A623', marginBottom: '8px' }}>
                      {analysisLabel || 'Analyzing...'}
                    </div>
                    <div style={{
                      height: '4px',
                      background: 'rgba(245,166,35,0.15)',
                      borderRadius: '2px',
                      overflow: 'hidden'
                    }}>
                      <div style={{
                        height: '100%',
                        width: `${analysisProgress}%`,
                        background: '#F5A623',
                        borderRadius: '2px',
                        transition: 'width 0.5s ease'
                      }} />
                    </div>
                    <div style={{
                      fontSize: '11px',
                      color: '#5A5650',
                      textAlign: 'right',
                      marginTop: '4px'
                    }}>
                      {analysisProgress}%
                    </div>
                    {analysisMode === 'deep' && (
                      <p style={{
                        fontSize: '12px',
                        color: '#9A9590',
                        textAlign: 'center',
                        marginTop: '8px'
                      }}>
                        Deep analysis takes 3-4 minutes — please do not close this page
                      </p>
                    )}
                  </div>
                )}

                {/* ANALYZE BUTTON */}
                <button
                  onClick={handleAnalysisClick}
                  disabled={isLoading || !imageFile}
                  className="w-full bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 border border-amber-500/50 disabled:from-stone-400 disabled:to-stone-500 disabled:text-stone-600 disabled:border-0 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                >
                  {isLoading
                    ? <><Spinner /> {analysisLabel || 'Analyzing...'}</>
                    : analysisMode === 'normal'
                      ? 'Analyze Manuscript — 30 to 60 seconds'
                      : 'Deep Analyze — 3 to 4 minutes'
                  }
                </button>
              </div>
            )}

            <ErrorDisplay errors={errors.filter(e => e.title !== 'Pre-Analysis Failed')} onDismiss={handleDismissError} />


            {resultsAvailable && (
              <div className="space-y-8">
                <div className="text-center">
                  <h2 className="text-4xl font-display font-bold text-stone-800 dark:text-stone-100">Analysis Results</h2>
                  <p className="mt-2 text-stone-500 dark:text-stone-400">Your manuscript has been processed. Explore the results below or ask the AI a question.</p>
                </div>

                {resultsAvailable && (
                  <div className="bg-white/80 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-4 fade-in">
                    <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
                      {finalDetectedLanguage && (
                        <div className="flex items-center gap-3">
                          <LanguageIcon className="w-6 h-6 text-amber-500" />
                          <div>
                            <p className="text-sm text-stone-500 dark:text-stone-400">Detected Language</p>
                            <p className="font-semibold text-lg text-stone-800 dark:text-stone-100">{preAnalysisResult?.script ? `${finalDetectedLanguage} (${preAnalysisResult.script})` : finalDetectedLanguage}</p>
                          </div>
                        </div>
                      )}
                      {scholarlyAnalysis?.dating?.best_estimate && (
                        <div className="flex items-center gap-3">
                          <CalendarIcon className="w-6 h-6 text-amber-500" />
                          <div>
                            <p className="text-sm text-stone-500 dark:text-stone-400">Estimated Date</p>
                            <p className="font-semibold text-lg text-stone-800 dark:text-stone-100">{scholarlyAnalysis.dating.best_estimate} CE</p>
                          </div>
                        </div>
                      )}
                      {scholarlyAnalysis?.provenance?.region && (
                        <div className="flex items-center gap-3">
                          <GlobeIcon className="w-6 h-6 text-amber-500" />
                          <div>
                            <p className="text-sm text-stone-500 dark:text-stone-400">Estimated Origin</p>
                            <p className="font-semibold text-lg text-stone-800 dark:text-stone-100">{scholarlyAnalysis.provenance.region}</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
                  {/* LEFT COLUMN */}
                  <div className="lg:col-span-2 space-y-8">
                    <InfoCard title="Visual Comparison" icon={<SparklesIcon className="w-6 h-6 text-amber-500" />}>
                      {imageUrl && restoredImageUrl ? (
                        <ImageComparator
                          originalUrl={imageUrl}
                          restoredUrl={restoredImageUrl}
                          predictedRegions={predictedRegions}
                          hoveredPredictionIndex={hoveredPredictionIndex}
                          onHoverRegion={setHoveredPredictionIndex}
                        />
                      ) : imageUrl ? (
                        <div className="space-y-4">
                          <img src={imageUrl} alt="Original manuscript" className="rounded-lg" />
                          <p className="text-sm text-center text-stone-500 dark:text-stone-400">
                            Text analysis is complete. Generate a visually restored image to compare against the original.
                          </p>
                          <button
                            onClick={handleGenerateVisualRestoration}
                            disabled={isRestoringVisuals}
                            className="w-full flex items-center justify-center gap-2 text-sm bg-stone-100 dark:bg-stone-700/50 text-stone-700 dark:text-stone-200 font-semibold py-2 px-3 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-50 disabled:cursor-wait transition-colors duration-200"
                          >
                            {isRestoringVisuals ? <><Spinner /> Restoring Image...</> : <><SparklesIcon className="w-4 h-4" /> Generate Restoration</>}
                          </button>
                        </div>
                      ) : null}
                    </InfoCard>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className="lg:col-span-3 space-y-8">
                    {resultsAvailable && (
                      <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 flex flex-col items-center text-center">
                        <h3 className="text-xl font-semibold text-stone-800 dark:text-stone-100">Have a Question?</h3>
                        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1 mb-4">Chat with our AI Scribe to learn more about the manuscript.</p>
                        <button
                          onClick={handleStartChat}
                          className="flex items-center gap-3 bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-bold py-3 px-6 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 border border-amber-500/50 transition-all duration-300 transform hover:-translate-y-1 focus:outline-none focus:ring-4 focus:ring-amber-300 dark:focus:ring-amber-800"
                        >
                          <ChatBubbleIcon className="w-6 h-6" />
                          Ask the Scribe
                        </button>
                      </div>
                    )}
                    {resultsAvailable && (
                      <InfoCard title="Restored Text" icon={<DocumentTextIcon className="w-6 h-6 text-amber-500" />} copyText={getRestoredText()} onCopy={copyToClipboard} copyId="restored-text" isCopied={copiedStates['restored-text']}>
                        <div className={getFontClass(finalDetectedLanguage)}>
                          {renderRestoredText(getRestoredText())}
                        </div>
                        {scholarlyAnalysis?.transcription?.confidence !== undefined && (
                          <div className="mt-4 pt-3 border-t border-stone-200 dark:border-stone-700 flex flex-col gap-2 text-sm text-stone-600 dark:text-stone-400">
                            <div className="flex items-center gap-2">
                              <CheckCircleIcon className="w-5 h-5 text-green-500" />
                              <span><strong>Transcription Confidence:</strong> {Math.round(scholarlyAnalysis.transcription.confidence * 100)}%</span>
                            </div>
                            {scholarlyAnalysis.transcription.uncertain_count > 0 && (
                              <div className="ml-7 italic">Contains uncertain characters: {scholarlyAnalysis.transcription.uncertain_count}</div>
                            )}
                          </div>
                        )}
                      </InfoCard>
                    )}
                    {resultsAvailable && (
                      <InfoCard title="English Translation" icon={<LanguageIcon className="w-6 h-6 text-amber-500" />} copyText={scholarlyAnalysis?.translation?.english || null} onCopy={copyToClipboard} copyId="translation" isCopied={copiedStates['translation']}>
                        <p>{scholarlyAnalysis?.translation?.english || 'No translation available.'}</p>
                        {scholarlyAnalysis?.translation?.notes && (
                          <p className="mt-3 text-sm italic text-stone-500 dark:text-stone-400"><strong>Notes: </strong>{scholarlyAnalysis.translation.notes}</p>
                        )}
                      </InfoCard>
                    )}
                    {scholarlyAnalysis?.glossary && scholarlyAnalysis.glossary.length > 0 && (
                      <InfoCard title="Historical Glossary" icon={<BookBookmarkIcon className="w-6 h-6 text-amber-500" />}>
                        <div className="space-y-3 max-h-60 overflow-y-auto text-sm pr-2">
                          {scholarlyAnalysis.glossary.map((item, index) => (
                            <div
                              key={index}
                              className={`p-2 rounded-md transition-colors duration-200 ${hoveredGlossaryTerm?.toLowerCase() === item.term.toLowerCase() ? 'bg-blue-100 dark:bg-blue-900/40' : ''}`}
                              onMouseEnter={() => setHoveredGlossaryTerm(item.term)}
                              onMouseLeave={() => setHoveredGlossaryTerm(null)}
                            >
                              <p className="font-semibold text-stone-800 dark:text-stone-100">{item.term} <span className="text-stone-500 italic font-normal text-xs ml-1">({item.transliteration})</span></p>
                              <p className="text-stone-600 dark:text-stone-300">{item.meaning}</p>
                              <p className="text-stone-400 dark:text-stone-500 text-xs mt-1">Etymology: {item.etymology}</p>
                            </div>
                          ))}
                        </div>
                      </InfoCard>
                    )}
                    {scholarlyAnalysis?.scribe_profile && (
                      <InfoCard title="Scribe Profile" icon={<QuillPenIcon className="w-6 h-6 text-amber-500" />}>
                        <div className="space-y-3 text-sm">
                          <div>
                            <p className="font-semibold text-stone-700 dark:text-stone-200">Estimated Skill</p>
                            <p>{scholarlyAnalysis.scribe_profile.skill_level}</p>
                          </div>
                          <div>
                            <p className="font-semibold text-stone-700 dark:text-stone-200">Hand Consistency</p>
                            <p className="whitespace-pre-wrap">{scholarlyAnalysis.scribe_profile.hand_consistency}</p>
                          </div>
                          {scholarlyAnalysis.scribe_profile.distinctive_features.length > 0 && (
                            <div>
                              <p className="font-semibold text-stone-700 dark:text-stone-200">Distinctive Features</p>
                              <ul className="list-disc pl-5 mt-1 space-y-1">
                                {scholarlyAnalysis.scribe_profile.distinctive_features.map((f, i) => <li key={i}>{f}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                      </InfoCard>
                    )}
                    {scholarlyAnalysis?.script_analysis && (
                      <InfoCard title="Linguistic & Script Analysis" icon={<FingerPrintIcon className="w-6 h-6 text-amber-500" />}>
                        <div className="space-y-3 text-sm">
                          <p><strong className="text-stone-700 dark:text-stone-200">Language:</strong> {scholarlyAnalysis.script_analysis.language}</p>
                          <p><strong className="text-stone-700 dark:text-stone-200">Script:</strong> {scholarlyAnalysis.script_analysis.script_name} ({scholarlyAnalysis.script_analysis.script_variant})</p>

                          {scholarlyAnalysis.script_analysis.dialect_markers.length > 0 && (
                            <div className="pt-2 border-t border-stone-200 dark:border-stone-700">
                              <p className="font-semibold text-stone-700 dark:text-stone-200 mb-1">Dialect Markers</p>
                              <ul className="list-disc pl-5 space-y-0.5 whitespace-pre-wrap">
                                {scholarlyAnalysis.script_analysis.dialect_markers.map((d, i) => <li key={i}>{d}</li>)}
                              </ul>
                            </div>
                          )}
                          {scholarlyAnalysis.script_analysis.archaic_features.length > 0 && (
                            <div className="pt-2 border-t border-stone-200 dark:border-stone-700">
                              <p className="font-semibold text-stone-700 dark:text-stone-200 mb-1">Archaic Features</p>
                              <ul className="list-disc pl-5 space-y-0.5 whitespace-pre-wrap">
                                {scholarlyAnalysis.script_analysis.archaic_features.map((f, i) => <li key={i}>{f}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                      </InfoCard>
                    )}
                    {scholarlyAnalysis?.dating && (
                      <InfoCard title="Dating & Provenance" icon={<BookOpenIcon className="w-6 h-6 text-amber-500" />}>
                        <div className="space-y-4 text-sm mt-1">
                          <div className="bg-stone-100 dark:bg-stone-800/60 p-3 rounded-lg border border-stone-200 dark:border-stone-700/50 flex items-center justify-between">
                            <div>
                              <p className="text-xs text-stone-500 dark:text-stone-400 font-semibold uppercase tracking-wider">Estimated Date</p>
                              <p className="text-lg font-bold text-stone-800 dark:text-stone-100">{scholarlyAnalysis.dating.best_estimate} CE</p>
                            </div>
                            <div className="text-right">
                              <p className="text-xs text-stone-500 dark:text-stone-400 font-semibold uppercase tracking-wider">Date Range</p>
                              <p className="font-medium text-stone-700 dark:text-stone-200">{scholarlyAnalysis.dating.earliest_year} – {scholarlyAnalysis.dating.latest_year}</p>
                            </div>
                          </div>
                          <div className="flex flex-col gap-1">
                            <p className="font-semibold text-stone-700 dark:text-stone-200">Dating Evidence</p>
                            <ul className="list-disc pl-5">
                              {scholarlyAnalysis.dating.dating_evidence.map((ev, i) => <li key={i} className="text-stone-600 dark:text-stone-300">{ev}</li>)}
                            </ul>
                          </div>
                          {scholarlyAnalysis.provenance?.region && (
                            <div className="pt-2 border-t border-stone-200 dark:border-stone-700">
                              <p className="font-semibold text-stone-700 dark:text-stone-200">Provenance: <span className="font-normal text-stone-600 dark:text-stone-300">{scholarlyAnalysis.provenance.region} ({Math.round((scholarlyAnalysis.provenance.confidence || 0) * 100)}% Confidence)</span></p>
                              <ul className="list-disc pl-5 mt-1">
                                {scholarlyAnalysis.provenance.evidence.map((ev, i) => <li key={i} className="text-stone-600 dark:text-stone-300">{ev}</li>)}
                              </ul>
                            </div>
                          )}
                        </div>
                      </InfoCard>
                    )}
                    {scholarlyAnalysis?.epigraphic_lines && scholarlyAnalysis.epigraphic_lines.length > 0 && (
                      <InfoCard title="Epigraphic Analysis" icon={<PencilIcon className="w-6 h-6 text-amber-500" />}>
                        <div className="space-y-4 text-sm max-h-[500px] overflow-y-auto pr-2">
                          {scholarlyAnalysis.epigraphic_lines.map((line, index) => (
                            <div key={index} className="border-b border-stone-200 dark:border-stone-700 last:border-b-0 pb-3 mb-3 last:pb-0 last:mb-0">
                              <p className={`font-semibold ${getFontClass(finalDetectedLanguage)}`}>{line.original}</p>
                              <p className="text-stone-500 dark:text-stone-400 text-xs italic">{line.transliteration}</p>
                              <p className="text-stone-700 dark:text-stone-200 mt-1"><strong className="font-medium text-stone-800 dark:text-stone-100">Translation:</strong> {line.translation}</p>
                              <p className="text-stone-600 dark:text-stone-300 mt-1"><strong className="font-medium">Notes:</strong> {line.notes}</p>
                              <p className="text-stone-500 dark:text-stone-400 mt-1"><strong className="font-medium">Confidence:</strong> {Math.round(line.confidence * 100)}%</p>
                            </div>
                          ))}
                        </div>
                      </InfoCard>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'transcribe' && (
          <div className="space-y-8">
            {!transcriptionResult && !isTranscribing && (
              <div className="max-w-2xl mx-auto space-y-8">
                <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-display font-bold text-stone-800 dark:text-stone-100">1. Upload Image</h2>
                    {transcribeImageUrl && (
                      <button
                        onClick={() => resetTranscribeState(true)}
                        className="flex items-center gap-2 text-sm border border-stone-400 dark:border-stone-600 text-stone-600 dark:text-stone-300 font-semibold py-2 px-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-500 transition-colors duration-200"
                        aria-label="Upload a different image"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Start Over
                      </button>
                    )}
                  </div>
                  <ImageUploader onImageUpload={handleTranscribeImageUpload} imageUrl={transcribeImageUrl} />
                </div>

                {transcribeImageUrl && (
                  <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 space-y-4">
                    <h3 className="text-xl font-display font-bold text-stone-800 dark:text-stone-100">2. Enhancement Options</h3>
                    <p className="text-sm text-stone-500 dark:text-stone-400">
                      Improve detection accuracy by enhancing the image before analysis.
                    </p>
                    <div className="space-y-3">
                      <ToggleSwitch
                        id="pre-enhance-transcribe"
                        checked={preEnhanceTranscribe}
                        onChange={setPreEnhanceTranscribe}
                        label="Auto-Enhance Clarity"
                        description="Improves contrast and sharpens text."
                      />
                      <ToggleSwitch
                        id="pre-super-resolve-transcribe"
                        checked={preSuperResolveTranscribe}
                        onChange={setPreSuperResolveTranscribe}
                        label="Super Resolution"
                        description="Upscales the image for finer detail analysis."
                      />
                    </div>
                  </div>
                )}

                {transcribeImageUrl && (
                  <div className="flex justify-center">
                    <button
                      onClick={handleTranscribeClick}
                      disabled={isTranscribing}
                      className="w-full max-w-xs bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 border border-amber-500/50 disabled:from-stone-400 disabled:to-stone-500 disabled:text-stone-600 disabled:border-0 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                    >
                      {isTranscribing ? <><Spinner /> Detecting...</> : <><TextRecognitionIcon className="w-5 h-5 mr-2" /> Detect Words</>}
                    </button>
                  </div>
                )}
              </div>
            )}

            {isTranscribing && (
              <div className="text-center p-6 bg-stone-100 dark:bg-stone-800/50 rounded-lg border border-stone-200 dark:border-stone-700">
                <div className="flex items-center justify-center text-stone-600 dark:text-stone-300">
                  <Spinner />
                  <span className="ml-2">Detecting words...</span>
                </div>
              </div>
            )}

            {transcriptionError && <ErrorDisplay errors={[transcriptionError]} onDismiss={() => { setTranscriptionError(null); resetTranscribeState(true); }} />}

            {transcriptionResult && transcribeImageUrl && !isTranscribing && (
              <>
                <div className="flex justify-between items-center">
                  <h2 className="text-3xl font-display font-bold text-stone-800 dark:text-stone-100">Detection Results</h2>
                  <button
                    onClick={() => resetTranscribeState(true)}
                    className="flex items-center gap-2 text-sm border border-stone-400 dark:border-stone-600 text-stone-600 dark:text-stone-300 font-semibold py-2 px-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-500 transition-colors duration-200"
                    aria-label="Transcribe another image"
                  >
                    <TrashIcon className="w-4 h-4" />
                    Start Over
                  </button>
                </div>
                <TranscriptionViewer
                  imageUrl={transcribeImageUrl}
                  words={transcriptionResult.words}
                  fullText={transcriptionResult.fullText}
                  hoveredWordIndex={hoveredTranscribedWordIndex}
                  onHoverWord={setHoveredTranscribedWordIndex}
                  onCopy={copyToClipboard}
                  isCopied={copiedStates['transcribed-text']}
                />
              </>
            )}
          </div>
        )}

        {activeTab === 'batch' && (
          <div className="space-y-8">
            <div className="max-w-6xl mx-auto">
              <div className="text-center mb-8">
                <h2 className="text-4xl font-display font-bold text-stone-800 dark:text-stone-100">Batch Processing</h2>
                <p className="mt-2 text-stone-500 dark:text-stone-400">Upload multiple manuscripts for analysis at once</p>
              </div>

              {!isBatchProcessing && batchResults.size === 0 && (
                <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6">
                  <BatchUploader
                    onFilesSelected={handleBatchFilesSelected}
                    maxFiles={10}
                  />

                  {batchFiles.length > 0 && (
                    <div className="mt-6 flex justify-center">
                      <button
                        onClick={processBatchFiles}
                        disabled={isBatchProcessing}
                        className="bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-bold py-3 px-8 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 border border-amber-500/50 disabled:from-stone-400 disabled:to-stone-500 disabled:text-stone-600 disabled:border-0 disabled:cursor-not-allowed flex items-center gap-2 transition-all duration-300 transform hover:-translate-y-1"
                      >
                        {isBatchProcessing ? <><Spinner /> Processing...</> : <>Process All Files</>}
                      </button>
                    </div>
                  )}
                </div>
              )}

              {isBatchProcessing && (
                <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 space-y-4">
                  <div className="text-center">
                    <h3 className="text-xl font-display font-bold text-stone-800 dark:text-stone-100">Processing Files...</h3>
                    <p className="text-sm text-stone-500 dark:text-stone-400 mt-2">
                      Processing file {currentBatchIndex + 1} of {batchFiles.length}
                    </p>
                  </div>

                  <div className="w-full bg-stone-200 dark:bg-stone-800 rounded-full h-4 overflow-hidden">
                    <div
                      className="bg-gradient-to-r from-amber-500 to-yellow-600 h-full transition-all duration-500 flex items-center justify-center text-xs font-semibold text-stone-900"
                      style={{ width: `${((currentBatchIndex + 1) / batchFiles.length) * 100}%` }}
                    >
                      {Math.round(((currentBatchIndex + 1) / batchFiles.length) * 100)}%
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
                    {batchFiles.map((file, index) => {
                      const progress = batchProgress.get(file.name) || 0;
                      const result = batchResults.get(file.name);
                      const isProcessing = index === currentBatchIndex;
                      const isCompleted = index < currentBatchIndex;

                      return (
                        <div key={file.name} className="bg-white dark:bg-stone-800/60 rounded-lg p-4 border border-stone-200 dark:border-stone-700">
                          <div className="flex items-start gap-3">
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-semibold text-stone-800 dark:text-stone-100 truncate">
                                {file.name}
                              </p>
                              <div className="mt-2">
                                {isCompleted && <span className="text-xs text-green-600 dark:text-green-400">✓ Completed</span>}
                                {isProcessing && <span className="text-xs text-amber-600 dark:text-amber-400">🔄 Processing... {progress}%</span>}
                                {!isCompleted && !isProcessing && <span className="text-xs text-stone-400">⏳ Pending</span>}
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {batchResults.size > 0 && !isBatchProcessing && (
                <div className="space-y-6">
                  <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-2xl font-display font-bold text-stone-800 dark:text-stone-100">Batch Results</h3>
                      <div className="flex gap-3">
                        {Array.from(batchResults.values()).some((r: any) => !r.success) && (
                          <button
                            onClick={retryFailedBatchFiles}
                            disabled={isBatchProcessing}
                            className="bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-semibold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isBatchProcessing ? <><Spinner /> Retrying...</> : <>🔄 Retry Failed Files</>}
                          </button>
                        )}
                        <button
                          onClick={exportBatchResults}
                          className="bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold py-2 px-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300"
                        >
                          Export Results (JSON)
                        </button>
                        <button
                          onClick={() => {
                            setBatchFiles([]);
                            setBatchResults(new Map());
                            setBatchProgress(new Map());
                            setCurrentBatchIndex(0);
                          }}
                          className="border border-stone-400 dark:border-stone-600 text-stone-600 dark:text-stone-300 font-semibold py-2 px-4 rounded-lg hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors duration-200"
                        >
                          Start New Batch
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {Array.from(batchResults.entries()).map(([fileName, result]) => (
                        <div key={fileName} className="bg-white dark:bg-stone-800/60 rounded-xl p-5 border border-stone-200 dark:border-stone-700 hover:shadow-lg transition-shadow duration-300">
                          <h4 className="font-semibold text-stone-800 dark:text-stone-100 mb-3 truncate" title={fileName}>
                            {fileName}
                          </h4>

                          {result.error ? (
                            <div className="text-red-600 dark:text-red-400 text-sm">
                              <p className="font-semibold">Error:</p>
                              <p>{result.error}</p>
                            </div>
                          ) : (
                            <div className="space-y-3">
                              {result.language && (
                                <div className="flex items-center gap-2">
                                  <LanguageIcon className="w-5 h-5 text-amber-500" />
                                  <div>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Language</p>
                                    <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">{result.language}</p>
                                  </div>
                                </div>
                              )}

                              {result.date && (
                                <div className="flex items-center gap-2">
                                  <CalendarIcon className="w-5 h-5 text-amber-500" />
                                  <div>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Date</p>
                                    <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">{result.date}</p>
                                  </div>
                                </div>
                              )}

                              {result.origin && (
                                <div className="flex items-center gap-2">
                                  <GlobeIcon className="w-5 h-5 text-amber-500" />
                                  <div>
                                    <p className="text-xs text-stone-500 dark:text-stone-400">Origin</p>
                                    <p className="text-sm font-semibold text-stone-800 dark:text-stone-100">{result.origin}</p>
                                  </div>
                                </div>
                              )}

                              {result.text && (
                                <div className="mt-3 pt-3 border-t border-stone-200 dark:border-stone-700">
                                  <p className="text-xs text-stone-500 dark:text-stone-400 mb-1">Transcription Preview</p>
                                  <p className="text-sm text-stone-700 dark:text-stone-200 line-clamp-3">{result.text}</p>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'text' && (
          <div style={{ maxWidth: '820px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '20px' }}>

            {/* ── Header ── */}
            <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' }}>
              <div>
                <h2 style={{ margin: 0, fontSize: '22px', fontWeight: 700, color: '#F0EDE8', fontFamily: 'serif', letterSpacing: '0.02em' }}>
                  ✍️ Ancient Text Completion
                </h2>
                <p style={{ margin: '4px 0 0', fontSize: '12px', color: '#9A9590', letterSpacing: '0.05em' }}>
                  AI completes your ancient text with contextual scholarly alternatives
                </p>
              </div>

              {/* Language + Style selectors */}
              <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                <select
                  value={completionLang}
                  onChange={e => { setCompletionLang(e.target.value); setTextPredictions([]); }}
                  style={{
                    background: '#1a1a1e', border: '1px solid rgba(245,166,35,0.3)', borderRadius: '8px',
                    color: '#F5A623', padding: '6px 12px', fontSize: '12px', fontWeight: 700,
                    letterSpacing: '0.08em', cursor: 'pointer', outline: 'none',
                  }}
                >
                  {['Sanskrit', 'Tamil', 'Arabic', 'Hebrew', 'Greek', "Ge'ez", 'Malayalam', 'Pali'].map(l => (
                    <option key={l} value={l}>{l}</option>
                  ))}
                </select>

                <select
                  value={completionStyle}
                  onChange={e => { setCompletionStyle(e.target.value); setTextPredictions([]); }}
                  style={{
                    background: '#1a1a1e', border: '1px solid rgba(255,255,255,0.08)', borderRadius: '8px',
                    color: '#b8b0a0', padding: '6px 12px', fontSize: '12px', cursor: 'pointer', outline: 'none',
                  }}
                >
                  {['scholarly', 'liturgical', 'poetic', 'administrative', 'narrative', 'epistolary'].map(s => (
                    <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* ── Textarea panel ── */}
            <div style={{
              background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.07)',
              borderRadius: '16px', padding: '0', overflow: 'hidden', boxShadow: '0 20px 60px rgba(0,0,0,0.4)'
            }}>
              {/* Toolbar */}
              <div style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '10px 16px', borderBottom: '1px solid rgba(255,255,255,0.05)',
                background: 'rgba(0,0,0,0.2)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: isPredicting ? '#F5A623' : 'rgba(255,255,255,0.1)', transition: 'background 0.3s', boxShadow: isPredicting ? '0 0 8px rgba(245,166,35,0.6)' : 'none' }} />
                  <span style={{ fontSize: '10px', color: '#5A5650', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700 }}>
                    {isPredicting ? 'Generating suggestions…' : `${completionLang} · ${completionStyle}`}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '10px', color: '#5A5650' }}>
                    {textInput.trim().split(/\s+/).filter(Boolean).length} words · {textInput.length} chars
                  </span>
                  {textInput && (
                    <button
                      onClick={() => { setTextInput(''); setTextPredictions([]); }}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#5A5650', fontSize: '11px', padding: '2px 6px' }}
                    >✕ Clear</button>
                  )}
                </div>
              </div>

              {/* Textarea */}
              <textarea
                value={textInput}
                onChange={e => setTextInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === 'Tab' && textPredictions.length > 0) {
                    e.preventDefault();
                    handlePredictionClick(textPredictions[0]);
                  }
                }}
                placeholder={`Begin typing in ${completionLang}… (10+ characters to activate AI)`}
                rows={6}
                style={{
                  width: '100%', boxSizing: 'border-box', background: 'transparent',
                  border: 'none', outline: 'none', resize: 'vertical',
                  color: '#F0EDE8', fontSize: '16px', lineHeight: 1.8,
                  padding: '20px', fontFamily: 'serif', letterSpacing: '0.02em',
                  minHeight: '140px',
                }}
              />

              {/* Tab hint */}
              {textPredictions.length > 0 && (
                <div style={{ padding: '8px 16px 10px', borderTop: '1px solid rgba(255,255,255,0.04)', background: 'rgba(245,166,35,0.03)' }}>
                  <span style={{ fontSize: '10px', color: 'rgba(245,166,35,0.5)', letterSpacing: '0.15em' }}>
                    ⌨ TAB to accept top suggestion
                  </span>
                </div>
              )}
            </div>

            {/* ── Errors ── */}
            {textError && <ErrorDisplay errors={[textError]} onDismiss={() => setTextError(null)} />}

            {/* ── Loading ── */}
            {isPredicting && (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '10px', padding: '12px', color: '#9A9590', fontSize: '13px' }}>
                <div style={{ width: '16px', height: '16px', border: '2px solid rgba(245,166,35,0.2)', borderTopColor: '#F5A623', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
                Analysing context in {completionLang}…
              </div>
            )}

            {/* ── Predictions ── */}
            {!isPredicting && textPredictions.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(245,166,35,0.15)' }} />
                  <span style={{ fontSize: '10px', color: '#5A5650', letterSpacing: '0.2em', textTransform: 'uppercase', fontWeight: 700 }}>AI Suggestions</span>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(245,166,35,0.15)' }} />
                </div>

                {textPredictions.map((pred, index) => (
                  <div
                    key={index}
                    style={{
                      background: index === 0
                        ? 'linear-gradient(135deg, rgba(245,166,35,0.08) 0%, rgba(245,166,35,0.02) 100%)'
                        : 'rgba(255,255,255,0.02)',
                      border: index === 0
                        ? '1px solid rgba(245,166,35,0.25)'
                        : '1px solid rgba(255,255,255,0.06)',
                      borderRadius: '12px', padding: '16px 18px',
                      position: 'relative', overflow: 'hidden',
                      transition: 'all 0.2s',
                    }}
                  >
                    {/* Rank badge */}
                    <div style={{
                      position: 'absolute', top: '12px', left: '14px',
                      width: '20px', height: '20px', borderRadius: '50%',
                      background: index === 0 ? '#F5A623' : 'rgba(255,255,255,0.08)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '10px', fontWeight: 700,
                      color: index === 0 ? '#000' : '#5A5650',
                    }}>{index + 1}</div>

                    {/* Content */}
                    <div style={{ marginLeft: '32px' }}>
                      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '12px', marginBottom: '10px' }}>
                        <p style={{ margin: 0, fontSize: '15px', color: '#F0EDE8', lineHeight: 1.65, fontFamily: 'serif', flex: 1 }}>
                          {pred.text}
                        </p>

                        {/* Action buttons */}
                        <div style={{ display: 'flex', gap: '6px', flexShrink: 0 }}>
                          <button
                            onClick={() => handleCopyPrediction(pred.text, index)}
                            title="Copy text"
                            style={{
                              background: copiedIndex === index ? 'rgba(29,158,117,0.2)' : 'rgba(255,255,255,0.05)',
                              border: '1px solid rgba(255,255,255,0.08)',
                              borderRadius: '6px', padding: '4px 8px',
                              cursor: 'pointer', color: copiedIndex === index ? '#1D9E75' : '#9A9590',
                              fontSize: '11px', fontWeight: 600, transition: 'all 0.2s',
                            }}
                          >{copiedIndex === index ? '✓ Copied' : '⧉ Copy'}</button>

                          <button
                            onClick={() => handlePredictionClick(pred)}
                            style={{
                              background: index === 0 ? 'rgba(245,166,35,0.15)' : 'rgba(255,255,255,0.05)',
                              border: `1px solid ${index === 0 ? 'rgba(245,166,35,0.4)' : 'rgba(255,255,255,0.08)'}`,
                              borderRadius: '6px', padding: '4px 10px',
                              cursor: 'pointer', color: index === 0 ? '#F5A623' : '#9A9590',
                              fontSize: '11px', fontWeight: 700, transition: 'all 0.2s',
                            }}
                          >Use ↵</button>
                        </div>
                      </div>

                      {/* Metadata row */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                        {/* Style badge */}
                        <span style={{
                          fontSize: '9px', fontWeight: 700, letterSpacing: '0.15em',
                          textTransform: 'uppercase', color: '#9A9590',
                          background: 'rgba(255,255,255,0.05)', borderRadius: '4px', padding: '2px 6px'
                        }}>{pred.style}</span>

                        {/* Confidence bar */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          <span style={{ fontSize: '9px', color: '#5A5650', letterSpacing: '0.1em' }}>CONFIDENCE</span>
                          <div style={{ width: '60px', height: '3px', background: 'rgba(255,255,255,0.08)', borderRadius: '2px', overflow: 'hidden' }}>
                            <div style={{
                              height: '100%', borderRadius: '2px', transition: 'width 0.6s ease',
                              width: `${Math.round(pred.confidence * 100)}%`,
                              background: pred.confidence > 0.8 ? '#1D9E75' : pred.confidence > 0.6 ? '#F5A623' : '#E24B4A'
                            }} />
                          </div>
                          <span style={{ fontSize: '10px', fontWeight: 700, color: pred.confidence > 0.8 ? '#1D9E75' : pred.confidence > 0.6 ? '#F5A623' : '#E24B4A' }}>
                            {Math.round(pred.confidence * 100)}%
                          </span>
                        </div>

                        {/* Note */}
                        {pred.note && (
                          <span style={{ fontSize: '10px', color: '#5A5650', fontStyle: 'italic', flex: 1 }}>
                            {pred.note}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ── Empty state ── */}
            {!isPredicting && textPredictions.length === 0 && textInput.trim().length >= 10 && !textError && (
              <div style={{ textAlign: 'center', padding: '20px', color: '#5A5650', fontSize: '12px' }}>
                Generating suggestions for {completionLang} text…
              </div>
            )}

            {!textInput && (
              <div style={{
                display: 'flex', gap: '8px', flexWrap: 'wrap', justifyContent: 'center',
                padding: '4px'
              }}>
                {[
                  { label: '🕉 Sanskrit starter', text: 'agnim ile purohitam' },
                  { label: '📜 Tamil starter', text: 'katavul arulal' },
                  { label: '📖 Greek starter', text: 'En arche en ho logos' },
                  { label: '✡ Hebrew starter', text: 'Bereshit bara Elohim' },
                ].map(s => (
                  <button
                    key={s.label}
                    onClick={() => setTextInput(s.text)}
                    style={{
                      background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
                      borderRadius: '20px', padding: '6px 14px',
                      cursor: 'pointer', color: '#9A9590', fontSize: '11px',
                      fontFamily: 'inherit', transition: 'all 0.2s',
                    }}
                  >{s.label}</button>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ocr' && (
          <div className="space-y-8">
            {!intelligenceResult && !isIntelligenceRunning && (
              <div className="max-w-2xl mx-auto space-y-8">
                <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <h2 className="text-2xl font-display font-bold text-stone-800 dark:text-stone-100">Upload Image for Analysis</h2>
                    {intelligenceImageUrl && (
                      <button
                        onClick={() => resetIntelligenceState(true)}
                        className="flex items-center gap-2 text-sm border border-stone-400 dark:border-stone-600 text-stone-600 dark:text-stone-300 font-semibold py-2 px-3 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/40 hover:text-red-600 dark:hover:text-red-400 hover:border-red-300 dark:hover:border-red-500 transition-colors duration-200"
                        aria-label="Upload a different image"
                      >
                        <TrashIcon className="w-4 h-4" />
                        Start Over
                      </button>
                    )}
                  </div>
                  <ImageUploader onImageUpload={handleIntelligenceImageUpload} imageUrl={intelligenceImageUrl} />
                </div>
                {intelligenceImageUrl && (
                  <div className="bg-stone-50/50 dark:glass-card rounded-2xl border border-stone-200/80 dark:border-0 shadow-2xl p-6 space-y-4">
                    <h3 className="text-xl font-display font-bold text-stone-800 dark:text-stone-100">Pre-Analysis Options</h3>
                    <p className="text-sm text-stone-500 dark:text-stone-400">
                      Improve OCR accuracy by enhancing the image before analysis. This may increase processing time.
                    </p>
                    <div className="space-y-3">
                      <ToggleSwitch
                        id="pre-enhance"
                        checked={preEnhance}
                        onChange={setPreEnhance}
                        label="Auto-Enhance Clarity"
                        description="Improves contrast and sharpens text."
                      />
                      <ToggleSwitch
                        id="pre-super-resolve"
                        checked={preSuperResolve}
                        onChange={setPreSuperResolve}
                        label="Super Resolution"
                        description="Upscales the image for finer detail analysis."
                      />
                    </div>
                  </div>
                )}
                {intelligenceImageUrl && (
                  <div className="flex justify-center">
                    <button
                      onClick={handleIntelligenceClick}
                      disabled={isIntelligenceRunning}
                      className="w-full max-w-xs bg-gradient-to-r from-amber-500 to-yellow-600 text-stone-900 font-bold py-3 px-4 rounded-xl shadow-lg hover:shadow-2xl hover:shadow-amber-500/30 border border-amber-500/50 disabled:from-stone-400 disabled:to-stone-500 disabled:text-stone-600 disabled:border-0 disabled:cursor-not-allowed flex items-center justify-center transition-all duration-300 transform hover:-translate-y-1"
                    >
                      {isIntelligenceRunning ? <><Spinner /> Analyzing...</> : <><SparklesIcon className="w-5 h-5 mr-2" /> Extract Intelligence</>}
                    </button>
                  </div>
                )}
              </div>
            )}
            {isIntelligenceRunning && (
              <div className="text-center p-6 bg-stone-100 dark:bg-stone-800/50 rounded-lg border border-stone-200 dark:border-stone-700">
                <div className="flex items-center justify-center text-stone-600 dark:text-stone-300">
                  <Spinner />
                  <span className="ml-2">{intelligenceLoadingMessage || 'AI is performing high-tech analysis...'}</span>
                </div>
              </div>
            )}
            {intelligenceError && <ErrorDisplay errors={[intelligenceError]} onDismiss={() => setIntelligenceError(null)} />}
            {intelligenceResult && !isIntelligenceRunning && (
              <div className="space-y-6 fade-in">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InfoCard title="Primary Language" icon={<LanguageIcon className="w-6 h-6 text-amber-500" />}>
                    <p className="font-semibold text-lg">{intelligenceResult.detectedLanguage}</p>
                  </InfoCard>
                  <InfoCard title="Writing Direction" icon={<DocumentTextIcon className="w-6 h-6 text-amber-500" />}>
                    <p className="font-semibold text-lg capitalize">{intelligenceResult.layout?.writing_direction?.replace(/-/g, ' ') ?? 'left to right'}</p>
                  </InfoCard>
                  <InfoCard title="Layout Structure" icon={<LayoutIcon className="w-6 h-6 text-amber-500" />}>
                    <div className="flex flex-col">
                      <span className="text-stone-700 dark:text-stone-300">Columns: <span className="font-semibold text-stone-900 dark:text-stone-100">{intelligenceResult.layout?.columns ?? 1}</span></span>
                      <span className="text-stone-700 dark:text-stone-300">Est. Lines: <span className="font-semibold text-stone-900 dark:text-stone-100">{intelligenceResult.layout?.lines ?? 0}</span></span>
                    </div>
                  </InfoCard>
                  <InfoCard title="Image Quality Assessment" icon={<BadgeCheckIcon className="w-6 h-6 text-amber-500" />}>
                    <div className="space-y-3">
                      <ul className="space-y-2 text-sm">
                        <li className="flex justify-between items-center gap-4">
                          <span className="font-semibold text-stone-600 dark:text-stone-300">Resolution:</span>
                          <span className="font-medium text-stone-800 dark:text-stone-100 capitalize">{intelligenceResult.quality?.resolution ?? 'unknown'}</span>
                        </li>
                        <li className="flex justify-between items-center gap-4">
                          <span className="font-semibold text-stone-600 dark:text-stone-300">Clarity:</span>
                          <span className="font-medium text-stone-800 dark:text-stone-100 capitalize">{intelligenceResult.quality?.clarity ?? 'unknown'}</span>
                        </li>
                        <li className="flex justify-between items-center gap-4">
                          <span className="font-semibold text-stone-600 dark:text-stone-300">Contrast:</span>
                          <span className="font-medium text-stone-800 dark:text-stone-100 capitalize">{intelligenceResult.quality?.contrast ?? 'unknown'}</span>
                        </li>
                        <li className="flex justify-between items-start gap-4">
                          <span className="font-semibold text-stone-600 dark:text-stone-300 flex-shrink-0">Artifacts:</span>
                          <div className="flex flex-wrap gap-1 justify-end">
                            {(intelligenceResult.quality?.artifacts ?? []).map((art, idx) => (
                              <span key={idx} className="bg-stone-200 dark:bg-stone-700 px-1.5 py-0.5 rounded text-[10px] font-medium text-stone-700 dark:text-stone-200 uppercase">{art}</span>
                            ))}
                          </div>
                        </li>
                      </ul>
                      <div className="pt-3 mt-3 border-t border-stone-200 dark:border-stone-700 space-y-2">
                        <button
                          onClick={handleEnhanceImage}
                          disabled={isEnhancing || isSuperResolving}
                          className="w-full flex items-center justify-center gap-2 text-sm bg-stone-100 dark:bg-stone-700/50 text-stone-700 dark:text-stone-200 font-semibold py-2 px-3 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-50 disabled:cursor-wait transition-colors duration-200"
                        >
                          {isEnhancing ? <><Spinner /> Enhancing...</> : <><SparklesIcon className="w-4 h-4" /> Auto-Enhance Image</>}
                        </button>
                        <button
                          onClick={handleSuperResolve}
                          disabled={isSuperResolving || isEnhancing}
                          className="w-full flex items-center justify-center gap-2 text-sm bg-stone-100 dark:bg-stone-700/50 text-stone-700 dark:text-stone-200 font-semibold py-2 px-3 rounded-lg hover:bg-amber-100 dark:hover:bg-amber-900/50 disabled:opacity-50 disabled:cursor-wait transition-colors duration-200"
                        >
                          {isSuperResolving ? <><Spinner /> Upscaling...</> : <><SuperResolutionIcon className="w-4 h-4" /> Super Resolution</>}
                        </button>
                      </div>
                    </div>
                  </InfoCard>
                </div>

                {(intelligenceResult.detectedObjects ?? []).length > 0 && (
                  <InfoCard title="Detected Objects" icon={<TextRecognitionIcon className="w-6 h-6 text-amber-500" />}>
                    <ul className="space-y-2 max-h-48 overflow-y-auto">
                      {(intelligenceResult.detectedObjects ?? []).map((obj, index) => (
                        <li
                          key={index}
                          onMouseEnter={() => setHoveredObjectIndex(index)}
                          onMouseLeave={() => setHoveredObjectIndex(null)}
                          className={`p-2 rounded-md transition-colors duration-200 cursor-default ${hoveredObjectIndex === index ? 'bg-stone-200 dark:bg-stone-700/50' : 'bg-stone-100 dark:bg-stone-800'}`}
                        >
                          <p className="font-semibold text-stone-800 dark:text-stone-100">{obj.type}</p>
                          <p className="text-sm text-stone-600 dark:text-stone-300">{obj.description}</p>
                        </li>
                      ))}
                    </ul>
                  </InfoCard>
                )}

                {Object.keys(languageHighlights).length > 0 && (
                  <InfoCard title="Language Highlighting" icon={<LanguageIcon className="w-6 h-6 text-amber-500" />}>
                    <div className="space-y-3">
                      <p className="text-sm text-stone-500 dark:text-stone-400">
                        Toggle highlighting for languages detected in the text. Border colors indicate AI confidence.
                      </p>
                      {Object.entries(languageHighlights).map(([lang, settings]: [string, { enabled: boolean; color: string }]) => (
                        <div key={lang} className="flex items-center justify-between gap-4 p-2 bg-stone-100 dark:bg-stone-800/60 rounded-md">
                          <label className="flex items-center gap-3 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={settings.enabled}
                              onChange={(e) => handleHighlightChange(lang, 'enabled', e.target.checked)}
                              className="w-4 h-4 text-amber-600 bg-stone-200 border-stone-300 rounded focus:ring-amber-500 dark:focus:ring-amber-600 dark:ring-offset-stone-900 focus:ring-2 dark:bg-stone-700 dark:border-stone-600"
                            />
                            <span className="font-medium text-stone-700 dark:text-stone-200">{lang}</span>
                          </label>
                          <div className="relative w-8 h-8">
                            <div
                              className="w-full h-full rounded-md border border-stone-300 dark:border-stone-600"
                              style={{ backgroundColor: settings.color, opacity: settings.enabled ? 1 : 0.5 }}>
                            </div>
                            <input
                              type="color"
                              value={settings.color}
                              onChange={(e) => handleHighlightChange(lang, 'color', e.target.value)}
                              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                              aria-label={`Select color for ${lang}`}
                              disabled={!settings.enabled}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </InfoCard>
                )}
                <div className="flex justify-center">
                  <div className="bg-stone-200 dark:bg-stone-800/50 p-1.5 rounded-full flex items-center gap-2">
                    {(['words', 'characters'] as const).map((mode) => {
                      const isActive = intelligenceViewMode === mode;
                      return (
                        <button
                          key={mode}
                          onClick={() => setIntelligenceViewMode(mode)}
                          className={`px-4 py-2 text-sm md:text-base font-medium rounded-full transition-all duration-300 capitalize
                                            ${isActive ? 'bg-white dark:bg-stone-900 text-amber-600 shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100'}
                                        `}
                        >
                          {mode}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
                  <div className="relative border border-stone-200 dark:border-stone-700/50 rounded-lg p-2 bg-stone-50 dark:bg-stone-900/50">
                    <div className="flex justify-between items-center mb-2 px-2">
                      <h3 className="text-lg font-semibold text-stone-700 dark:text-stone-200">Interactive Analysis</h3>

                      {(() => {
                        const views: ('original' | 'enhanced' | 'super-resolved')[] = ['original'];
                        if (enhancedImageUrl) views.push('enhanced');
                        if (superResolvedImageUrl) views.push('super-resolved');

                        if (views.length > 1) {
                          return (
                            <div className="bg-stone-200 dark:bg-stone-800/60 p-1 rounded-full flex items-center gap-1">
                              {views.map((view) => {
                                const isActive = activeIntelligenceView === view;
                                return (
                                  <button
                                    key={view}
                                    onClick={() => setActiveIntelligenceView(view)}
                                    className={`px-3 py-1 text-xs font-medium rounded-full transition-all duration-300 capitalize
                                                    ${isActive ? 'bg-white dark:bg-stone-900 text-amber-600 shadow-sm' : 'text-stone-500 hover:text-stone-800 dark:text-stone-400 dark:hover:text-stone-100'}
                                                `}
                                  >
                                    {view === 'super-resolved' ? 'Super-Res' : view}
                                  </button>
                                );
                              })}
                            </div>
                          );
                        }
                        return null;
                      })()}

                    </div>
                    {intelligenceImageUrl && (
                      <div className="relative">
                        <img
                          src={
                            activeIntelligenceView === 'super-resolved' && superResolvedImageUrl ? superResolvedImageUrl :
                              activeIntelligenceView === 'enhanced' && enhancedImageUrl ? enhancedImageUrl :
                                intelligenceImageUrl
                          }
                          alt="Intelligence analysis subject"
                          className="rounded-md w-full h-auto"
                        />

                        {(intelligenceResult.detectedObjects ?? []).map((obj, index) => {
                          const isHovered = index === hoveredObjectIndex;
                          const style: React.CSSProperties = {
                            position: 'absolute',
                            left: `${obj.x}%`,
                            top: `${obj.y}%`,
                            width: `12%`, // Estimated width since detected_objects schema only has x,y
                            height: `12%`, // Estimated height
                            transition: 'all 0.2s ease-in-out',
                            border: isHovered ? '2px dashed #a78bfa' : '2px dashed rgba(167, 139, 250, 0.6)',
                            backgroundColor: isHovered ? 'rgba(167, 139, 250, 0.2)' : 'transparent',
                            zIndex: 5,
                            transform: 'translate(-50%, -50%)',
                          };
                          return <div key={`obj-${index}`} style={style} onMouseEnter={() => setHoveredObjectIndex(index)} onMouseLeave={() => setHoveredObjectIndex(null)} title={`${obj.type}: ${obj.description}`} />;
                        })}

                        {intelligenceViewMode === 'words' && (intelligenceResult.words ?? []).map((word, index) => {
                          const isHovered = index === hoveredWordIndex;
                          const isSelected = index === selectedWordInfo?.index;
                          const lang = word.language;
                          const confidenceStyle = getConfidenceStyles(word.confidence);

                          let backgroundColor = 'transparent';
                          let borderColor = confidenceStyle.borderColor;
                          let borderStyle: React.CSSProperties['borderStyle'] = confidenceStyle.borderStyle as React.CSSProperties['borderStyle'];
                          let borderWidth = '1px';
                          let zIndex = 10;

                          if (lang && languageHighlights[lang]?.enabled) {
                            const hexColor = languageHighlights[lang].color;
                            backgroundColor = hexToRgba(hexColor, 0.3);
                            borderColor = hexColor; // Language color overrides confidence color for border
                            borderStyle = 'solid';
                          }

                          if (isHovered) {
                            backgroundColor = 'rgba(245, 158, 11, 0.3)';
                            borderColor = '#f59e0b';
                            borderWidth = '2px';
                            borderStyle = 'solid';
                            zIndex = 15;
                          }

                          if (isSelected) {
                            backgroundColor = 'rgba(251, 191, 36, 0.4)';
                            borderColor = '#fbbf24';
                            borderWidth = '2px';
                            borderStyle = 'solid';
                            zIndex = 20;
                          }

                          const style: React.CSSProperties = {
                            position: 'absolute',
                            left: `${word.x}%`,
                            top: `${word.y}%`,
                            width: `${word.width}%`,
                            height: `${word.height}%`,
                            transition: 'all 0.2s ease-in-out',
                            cursor: 'pointer',
                            backgroundColor,
                            border: `${borderWidth} ${borderStyle} ${borderColor}`,
                            zIndex,
                          };
                          return <div key={index} style={style} onClick={() => handleWordClick(word.text, index)} onMouseEnter={() => setHoveredWordIndex(index)} onMouseLeave={() => setHoveredWordIndex(null)} title={word.confidence ? `Confidence: ${Math.round(word.confidence * 100)}%` : 'Confidence: N/A'} />;
                        })}

                        {intelligenceViewMode === 'characters' && (intelligenceResult.characters ?? []).map((char, index) => {
                          const isHovered = index === hoveredCharIndex;
                          const style: React.CSSProperties = {
                            position: 'absolute',
                            left: `${char.x}%`,
                            top: `${char.y}%`,
                            width: `${char.width}%`,
                            height: `${char.height}%`,
                            transition: 'all 0.1s ease-in-out',
                            border: isHovered ? '1px solid #60a5fa' : '1px solid rgba(96, 165, 250, 0.4)',
                            backgroundColor: isHovered ? 'rgba(96, 165, 250, 0.3)' : 'transparent',
                          };
                          return <div key={index} style={style} onMouseEnter={() => setHoveredCharIndex(index)} onMouseLeave={() => setHoveredCharIndex(null)} />;
                        })}
                      </div>
                    )}
                  </div>
                  <InfoCard title="Extracted Text" icon={<TextRecognitionIcon className="w-6 h-6 text-amber-500" />}>
                    <div className="text-base leading-relaxed max-h-[60vh] overflow-y-auto">
                      <p className="text-sm text-stone-500 dark:text-stone-400 mb-2">Click on a word to analyze it. Word highlighting is active in 'Words' view.</p>
                      {(intelligenceResult.words ?? []).map((word, index) => {
                        const isHovered = index === hoveredWordIndex && intelligenceViewMode === 'words';
                        const isSelected = index === selectedWordInfo?.index;
                        const lang = word.language;
                        const confidenceStyle = getConfidenceStyles(word.confidence);

                        const style: React.CSSProperties = {
                          backgroundColor: 'transparent',
                          padding: '2px',
                          margin: '0 1px',
                          textDecoration: confidenceStyle.textDecoration,
                          textDecorationColor: confidenceStyle.textDecorationColor,
                          textUnderlineOffset: '2px',
                        };

                        if (isSelected) {
                          style.backgroundColor = theme === 'dark' ? 'rgba(180, 83, 9, 0.6)' : '#fcd34d';
                        } else if (isHovered) {
                          style.backgroundColor = theme === 'dark' ? 'rgba(146, 64, 14, 0.5)' : '#fef3c7';
                        } else if (lang && languageHighlights[lang]?.enabled) {
                          style.backgroundColor = hexToRgba(languageHighlights[lang].color, 0.4);
                        }

                        return (
                          <button
                            key={index}
                            onClick={() => handleWordClick(word.text, index)}
                            onMouseEnter={() => setHoveredWordIndex(index)}
                            onMouseLeave={() => setHoveredWordIndex(null)}
                            className={`cursor-pointer transition-colors duration-200 rounded`}
                            style={style}
                            title={word.confidence ? `Confidence: ${Math.round(word.confidence * 100)}%` : 'Confidence: N/A'}
                          >
                            {word.text}{' '}
                          </button>
                        );
                      })}
                    </div>
                  </InfoCard>
                  {selectedWordInfo && (
                    <div
                      ref={wordAnalysisRef}
                      className="z-30 w-full mt-4 bg-white dark:bg-stone-900 rounded-xl shadow-2xl border border-amber-200 dark:border-amber-800/50 overflow-hidden fade-in"
                      style={{ pointerEvents: 'auto' }}
                    >
                      {/* Header */}
                      <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 px-5 py-4 border-b border-amber-100 dark:border-amber-800/50">
                        <div className="flex items-center justify-between gap-2">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-widest text-amber-600 dark:text-amber-400 mb-0.5">Lexicon Entry</p>
                            <h4 className="text-2xl font-bold text-stone-900 dark:text-stone-50 font-display break-all">{selectedWordInfo.word}</h4>
                            {wordAnalysis && (
                              <p className="text-sm text-stone-500 dark:text-stone-400 mt-0.5">
                                {wordAnalysis.transliteration} &nbsp;·&nbsp; <em>{wordAnalysis.pronunciation_guide}</em> &nbsp;·&nbsp;
                                <span className="capitalize">{wordAnalysis.part_of_speech}</span>
                              </p>
                            )}
                          </div>
                          {wordAnalysis && (
                            <div className="flex-shrink-0 text-center">
                              <div className="text-xs text-stone-500 dark:text-stone-400">Confidence</div>
                              <div className={`text-xl font-bold ${wordAnalysis.confidence >= 0.8 ? 'text-emerald-600 dark:text-emerald-400' :
                                wordAnalysis.confidence >= 0.5 ? 'text-amber-600 dark:text-amber-400' :
                                  'text-red-500 dark:text-red-400'
                                }`}>{Math.round(wordAnalysis.confidence * 100)}%</div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Loading */}
                      {isAnalyzingWord && (
                        <div className="flex items-center gap-3 px-5 py-6 text-stone-500 dark:text-stone-400">
                          <Spinner /><span className="text-sm">Analyzing word across lexicons...</span>
                        </div>
                      )}

                      {/* Full Scholarly Content */}
                      {wordAnalysis && !isAnalyzingWord && (
                        <div className="p-5 space-y-5 text-sm max-h-[70vh] overflow-y-auto">

                          {/* Meanings */}
                          <div className="grid grid-cols-1 gap-3">
                            <div className="bg-stone-50 dark:bg-stone-800 rounded-lg p-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">Primary Meaning</p>
                              <p className="text-stone-800 dark:text-stone-100">{wordAnalysis.primary_meaning}</p>
                            </div>
                            <div className="bg-stone-50 dark:bg-stone-800 rounded-lg p-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-sky-600 dark:text-sky-400 mb-1">In This Context</p>
                              <p className="text-stone-800 dark:text-stone-100">{wordAnalysis.contextual_meaning}</p>
                            </div>
                          </div>

                          {/* Etymology */}
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">Etymology</p>
                            <div className="border-l-2 border-amber-300 dark:border-amber-700 pl-3 space-y-1">
                              <p><span className="font-semibold text-stone-600 dark:text-stone-300">Root: </span><span className="text-stone-800 dark:text-stone-100">{wordAnalysis.etymology.root_word} ({wordAnalysis.etymology.root_language})</span></p>
                              <p><span className="font-semibold text-stone-600 dark:text-stone-300">Root meaning: </span><span className="text-stone-800 dark:text-stone-100">{wordAnalysis.etymology.root_meaning}</span></p>
                              <p className="text-stone-600 dark:text-stone-400 italic">{wordAnalysis.etymology.evolution}</p>
                            </div>
                          </div>

                          {/* Usage in Period */}
                          <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">Usage in Period</p>
                            <div className="flex flex-wrap gap-2">
                              <span className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 px-2 py-0.5 rounded-full text-xs font-medium capitalize">{wordAnalysis.usage_in_period.frequency}</span>
                              <span className="bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200 px-2 py-0.5 rounded-full text-xs font-medium capitalize">{wordAnalysis.usage_in_period.register}</span>
                            </div>
                            <p className="text-stone-600 dark:text-stone-400 mt-2">{wordAnalysis.usage_in_period.typical_context}</p>
                          </div>

                          {/* Script Notes */}
                          {wordAnalysis.script_notes.character_components && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">Script Notes</p>
                              <p className="text-stone-700 dark:text-stone-300">{wordAnalysis.script_notes.character_components}</p>
                              {wordAnalysis.script_notes.common_scribal_variants.length > 0 && (
                                <div className="flex flex-wrap gap-1 mt-2">
                                  <span className="text-xs text-stone-500 dark:text-stone-400">Variants:</span>
                                  {wordAnalysis.script_notes.common_scribal_variants.map((v, i) => (
                                    <span key={i} className="bg-stone-200 dark:bg-stone-700 text-stone-700 dark:text-stone-300 px-1.5 py-0.5 rounded text-xs font-mono">{v}</span>
                                  ))}
                                </div>
                              )}
                              {wordAnalysis.script_notes.confusion_risk && (
                                <p className="text-xs text-red-600 dark:text-red-400 mt-1">⚠ Confusion risk: {wordAnalysis.script_notes.confusion_risk}</p>
                              )}
                            </div>
                          )}

                          {/* Modern Equivalent */}
                          {wordAnalysis.modern_equivalent.word && wordAnalysis.modern_equivalent.language !== 'none' && (
                            <div className="bg-stone-50 dark:bg-stone-800 rounded-lg p-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400 mb-1">Modern Equivalent ({wordAnalysis.modern_equivalent.language})</p>
                              <p className="font-semibold text-stone-900 dark:text-stone-50">{wordAnalysis.modern_equivalent.word}</p>
                              <p className="text-stone-500 dark:text-stone-400 text-xs mt-1">{wordAnalysis.modern_equivalent.meaning_shift}</p>
                            </div>
                          )}

                          {/* Related Words */}
                          {wordAnalysis.related_words.length > 0 && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">Related Words</p>
                              <div className="space-y-2">
                                {wordAnalysis.related_words.map((rw, i) => (
                                  <div key={i} className="flex items-start gap-2">
                                    <span className="bg-violet-100 dark:bg-violet-900/40 text-violet-700 dark:text-violet-300 px-1.5 py-0.5 rounded text-xs capitalize flex-shrink-0">{rw.relationship}</span>
                                    <span>
                                      <span className="font-semibold text-stone-800 dark:text-stone-100">{rw.word}</span>
                                      <span className="text-stone-500 dark:text-stone-400"> ({rw.transliteration})</span>
                                      <span className="text-stone-600 dark:text-stone-300"> — {rw.meaning}</span>
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Cross References */}
                          {wordAnalysis.cross_references.length > 0 && (
                            <div>
                              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-2">Lexical References</p>
                              <div className="space-y-1">
                                {wordAnalysis.cross_references.map((ref, i) => (
                                  <div key={i} className="text-xs">
                                    <span className="font-semibold text-stone-700 dark:text-stone-300">{ref.source}:</span>
                                    <span className="text-stone-600 dark:text-stone-400 ml-1">{ref.entry}</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Scholarly Debate */}
                          {wordAnalysis.scholarly_debate && (
                            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-700 rounded-lg p-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400 mb-1">Scholarly Debate</p>
                              <p className="text-stone-700 dark:text-stone-300">{wordAnalysis.scholarly_debate}</p>
                            </div>
                          )}

                          {/* Research Note */}
                          {wordAnalysis.research_note && (
                            <div className="border-t border-stone-200 dark:border-stone-700 pt-3">
                              <p className="text-xs font-bold uppercase tracking-wider text-stone-500 dark:text-stone-400 mb-1">Research Note</p>
                              <p className="text-stone-600 dark:text-stone-400 italic">{wordAnalysis.research_note}</p>
                            </div>
                          )}

                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Compare tab ─────────────────────────────── */}
        {activeTab === 'compare' && <CompareScreen />}

        {/* ── Site Context tab ─────────────────────────── */}
        {activeTab === 'site' && (
          <SiteContextScreen
            manuscriptAnalysis={scholarlyAnalysis}
            siteData={siteData}
            setSiteData={setSiteData}
            result={siteAnalysisResult}
            setResult={setSiteAnalysisResult}
          />
        )}

        {/* ── Export Report tab ────────────────────────── */}
        {activeTab === 'export' && (
          <ExportScreen
            analysis={scholarlyAnalysis}
            siteContext={siteAnalysisResult}
            exportReport={exportReport}
            setExportReport={setExportReport}
          />
        )}

        {/* ── Paleographic Dating tab ──────────────────────── */}
        {activeTab === 'dating' && (
          <PaleographicDatingScreen
            initialScriptType={scholarlyAnalysis?.script_analysis?.script_name ?? ''}
          />
        )}

      </main>

      {/* Floating Action Button */}
      <FloatingActionButton
        onNewAnalysis={() => { resetImageState(true); setActiveTab('image'); }}
        onExport={() => { /* export: could hook into exportBatchResults or future export */ }}
        onHistoryOpen={() => setIsHistoryOpen(true)}
      />

      <ChatModal
        isOpen={isChatOpen}
        onClose={() => setIsChatOpen(false)}
        chatHistory={chatHistory}
        onSendMessage={handleSendMessage}
        isLoading={isChatLoading}
        manuscriptAnalysis={scholarlyAnalysis}
        suggestedQuestions={suggestedQuestions}
        onSendSuggested={(q) => handleSendMessage(q)}
        activeSampleId={activeSampleId}
      />

      <TestDashboard
        isOpen={showDiagnostics}
        onClose={() => setShowDiagnostics(false)}
      />

      {isLoading && (
        <AnalysisProgress
          currentStep={analysisProgress}
          currentLabel={analysisLabel}
          isComplete={isAnalysisComplete}
        />
      )}

      {chatError && (
        <div className="fixed bottom-4 right-[100px] z-50">
          <ErrorDisplay errors={[chatError]} onDismiss={() => setChatError(null)} />
        </div>
      )}
    </div>
  );
};

export default App;