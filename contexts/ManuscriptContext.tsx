import React, { createContext, useContext, useReducer, ReactNode } from 'react';
export type ScholarlyAnalysisResult = any;
export type Language = string;
export type PreAnalysisResult = any;
export type Region = any;
import { AppError } from '../components/ErrorDisplay';

// State interface
export interface ManuscriptState {
  // Image
  imageFile: File | null;
  imageUrl: string | null;
  
  // Analysis results
  scholarlyAnalysis: ScholarlyAnalysisResult | null;
  restoredImageUrl: string | null;
  predictedRegions: Region[] | null;
  finalDetectedLanguage: Language | 'Unknown' | null;
  

  // Pre-analysis
  preAnalysisResult: PreAnalysisResult | null;
  preAnalysisError: AppError | null;
  analysisError: AppError | null;
  restorationError: AppError | null;
  
  // UI state
  isLoading: boolean;
  isAnalyzing: boolean;
  isRestoring: boolean;
  isRestoringVisuals: boolean;
  isPreAnalyzing: boolean;
  showFullAnalysis: boolean;
  errors: AppError[];
  hoveredPredictionIndex: number | null;
  hoveredGlossaryTerm: string | null;
  hoveredLineIndex: number | null;
  hoveredCharIndex: number | null;
  copiedLines: Set<number>;
  copiedChars: Set<number>;
  copiedFullTranscription: boolean;
  
  // Settings
  preEnhanceAnalysis: boolean;
  preSuperResolveAnalysis: boolean;
  
  // Loading messages
  analysisLoadingMessage: string;
}

// Action types
type ManuscriptAction =
  | { type: 'SET_IMAGE'; payload: { file: File; url: string } }
  | { type: 'SET_PRE_ANALYSIS_RESULT'; payload: PreAnalysisResult }
  | { type: 'SET_PRE_ANALYSIS_ERROR'; payload: AppError | null }
  | { type: 'SET_ANALYSIS_RESULT'; payload: Partial<ManuscriptState> }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_PRE_ANALYZING'; payload: boolean }
  | { type: 'SET_RESTORING_VISUALS'; payload: boolean }
  | { type: 'ADD_ERROR'; payload: AppError }
  | { type: 'REMOVE_ERROR'; payload: string }
  | { type: 'SET_HOVERED_PREDICTION'; payload: number | null }
  | { type: 'SET_HOVERED_GLOSSARY_TERM'; payload: string | null }
  | { type: 'SET_PRE_ENHANCE'; payload: boolean }
  | { type: 'SET_PRE_SUPER_RESOLVE'; payload: boolean }
  | { type: 'SET_LOADING_MESSAGE'; payload: string }
  | { type: 'RESET_ALL' }
  | { type: 'RESET_RESULTS' };

// Initial state
const initialState: ManuscriptState = {
  imageFile: null,
  imageUrl: null,
  scholarlyAnalysis: null,
  restoredImageUrl: null,
  predictedRegions: null,
  finalDetectedLanguage: null,
  preAnalysisResult: null,
  preAnalysisError: null,
  analysisError: null,
  restorationError: null,
  isLoading: false,
  isAnalyzing: false,
  isRestoring: false,
  isRestoringVisuals: false,
  isPreAnalyzing: false,
  showFullAnalysis: false,
  errors: [],
  hoveredPredictionIndex: null,
  hoveredGlossaryTerm: null,
  hoveredLineIndex: null,
  hoveredCharIndex: null,
  copiedLines: new Set(),
  copiedChars: new Set(),
  copiedFullTranscription: false,
  preEnhanceAnalysis: false,
  preSuperResolveAnalysis: false,
  analysisLoadingMessage: '',
};

// Reducer
function manuscriptReducer(state: ManuscriptState, action: ManuscriptAction): ManuscriptState {
  switch (action.type) {
    case 'SET_IMAGE':
      return {
        ...state,
        imageFile: action.payload.file,
        imageUrl: action.payload.url,
      };
    
    case 'SET_PRE_ANALYSIS_RESULT':
      return {
        ...state,
        preAnalysisResult: action.payload,
        preAnalysisError: null,
      };
    
    case 'SET_PRE_ANALYSIS_ERROR':
      return {
        ...state,
        preAnalysisError: action.payload,
        preAnalysisResult: null,
      };
    
    case 'SET_ANALYSIS_RESULT':
      return {
        ...state,
        ...action.payload,
      };
    
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    
    case 'SET_PRE_ANALYZING':
      return {
        ...state,
        isPreAnalyzing: action.payload,
      };
    
    case 'SET_RESTORING_VISUALS':
      return {
        ...state,
        isRestoringVisuals: action.payload,
      };
    
    case 'ADD_ERROR':
      return {
        ...state,
        errors: [...state.errors, action.payload],
      };
    
    case 'REMOVE_ERROR':
      return {
        ...state,
        errors: state.errors.filter(e => e.title !== action.payload),
      };
    
    case 'SET_HOVERED_PREDICTION':
      return {
        ...state,
        hoveredPredictionIndex: action.payload,
      };
    
    case 'SET_HOVERED_GLOSSARY_TERM':
      return {
        ...state,
        hoveredGlossaryTerm: action.payload,
      };
    
    case 'SET_PRE_ENHANCE':
      return {
        ...state,
        preEnhanceAnalysis: action.payload,
      };
    
    case 'SET_PRE_SUPER_RESOLVE':
      return {
        ...state,
        preSuperResolveAnalysis: action.payload,
      };
    
    case 'SET_LOADING_MESSAGE':
      return {
        ...state,
        analysisLoadingMessage: action.payload,
      };
    
    case 'RESET_RESULTS':
      return {
        ...state,
        restoredImageUrl: null,
        predictedRegions: null,
        scholarlyAnalysis: null,
        finalDetectedLanguage: null,
        errors: [],
        hoveredPredictionIndex: null,
        hoveredGlossaryTerm: null,
      };
    
    case 'RESET_ALL':
      // Cleanup URLs before reset
      if (state.imageUrl) {
        URL.revokeObjectURL(state.imageUrl);
      }
      if (state.restoredImageUrl) {
        URL.revokeObjectURL(state.restoredImageUrl);
      }
      return initialState;
    
    default:
      return state;
  }
}

// Context
interface ManuscriptContextType {
  state: ManuscriptState;
  dispatch: React.Dispatch<ManuscriptAction>;
  actions: {
    uploadImage: (file: File) => void;
    resetImage: () => void;
    setPreEnhanceAnalysis: (value: boolean) => void;
    setPreSuperResolveAnalysis: (value: boolean) => void;
    performPreAnalysis: (file: File, preEnhance: boolean, preSuperResolve: boolean) => Promise<void>;
    performComprehensiveAnalysis: (file: File, preEnhance: boolean, preSuperResolve: boolean) => Promise<void>;
    performRestoration: (file: File) => Promise<void>;
    setShowFullAnalysis: (value: boolean) => void;
    setHoveredLineIndex: (index: number | null) => void;
    setHoveredCharIndex: (index: number | null) => void;
    copyLineToClipboard: (lineIndex: number) => void;
    copyCharToClipboard: (charIndex: number) => void;
    copyFullTranscription: () => void;
  };
}

const ManuscriptContext = createContext<ManuscriptContextType | undefined>(undefined);

// Provider
export const ManuscriptProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(manuscriptReducer, initialState);
  
  // Action creators
  const actions = {
    uploadImage: (file: File) => {
      const url = URL.createObjectURL(file);
      dispatch({ type: 'SET_IMAGE', payload: { file, url } });
      dispatch({ type: 'RESET_RESULTS' });
    },
    
    resetImage: () => {
      dispatch({ type: 'RESET_ALL' });
    },
    
    setPreEnhanceAnalysis: (value: boolean) => {
      dispatch({ type: 'SET_PRE_ENHANCE', payload: value });
    },
    
    setPreSuperResolveAnalysis: (value: boolean) => {
      dispatch({ type: 'SET_PRE_SUPER_RESOLVE', payload: value });
    },
    
    performPreAnalysis: async (file: File, preEnhance: boolean, preSuperResolve: boolean) => {
      // This will be implemented when we integrate with geminiService
      console.warn('performPreAnalysis not yet implemented in context');
    },
    
    performComprehensiveAnalysis: async (file: File, preEnhance: boolean, preSuperResolve: boolean) => {
      // This will be implemented when we integrate with geminiService
      console.warn('performComprehensiveAnalysis not yet implemented in context');
    },
    
    performRestoration: async (file: File) => {
      // This will be implemented when we integrate with geminiService
      console.warn('performRestoration not yet implemented in context');
    },
    
    setShowFullAnalysis: (value: boolean) => {
      // Need to add this to state and reducer
      console.warn('setShowFullAnalysis not yet implemented in context');
    },
    
    setHoveredLineIndex: (index: number | null) => {
      // Need to add this to state and reducer
      console.warn('setHoveredLineIndex not yet implemented in context');
    },
    
    setHoveredCharIndex: (index: number | null) => {
      // Need to add this to state and reducer
      console.warn('setHoveredCharIndex not yet implemented in context');
    },
    
    copyLineToClipboard: (lineIndex: number) => {
      // Need to implement clipboard functionality
      console.warn('copyLineToClipboard not yet implemented in context');
    },
    
    copyCharToClipboard: (charIndex: number) => {
      // Need to implement clipboard functionality
      console.warn('copyCharToClipboard not yet implemented in context');
    },
    
    copyFullTranscription: () => {
      // Need to implement clipboard functionality
      console.warn('copyFullTranscription not yet implemented in context');
    },
  };
  
  return (
    <ManuscriptContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </ManuscriptContext.Provider>
  );
};

// Custom hook
export const useManuscript = () => {
  const context = useContext(ManuscriptContext);
  if (!context) {
    throw new Error('useManuscript must be used within ManuscriptProvider');
  }
  return context;
};
