// ========================================
// CONTEXTO GLOBAL DA APLICAÇÃO
// Gerencia o estado de toda a aplicação
// ========================================

import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import {
  AppStep,
  ApostilaConfig,
  ApostilaPage,
  ApostilaProject,
  ContentBlock,
  CoverageReport,
  FinalCheck,
  TraceabilityItem,
  UploadState,
} from '@/types';

/** Estado global */
interface AppState {
  currentStep: AppStep;
  uploadState: UploadState;
  rawContent: ContentBlock[];
  coverageReport: CoverageReport | null;
  traceability: TraceabilityItem[];
  config: ApostilaConfig;
  pages: ApostilaPage[];
  finalCheck: FinalCheck | null;
  currentProject: ApostilaProject | null;
  editingPageId: string | null;
}

/** Ações */
type AppAction =
  | { type: 'SET_STEP'; payload: AppStep }
  | { type: 'SET_UPLOAD_STATE'; payload: Partial<UploadState> }
  | { type: 'SET_RAW_CONTENT'; payload: ContentBlock[] }
  | { type: 'SET_COVERAGE_REPORT'; payload: CoverageReport }
  | { type: 'SET_TRACEABILITY'; payload: TraceabilityItem[] }
  | { type: 'SET_CONFIG'; payload: Partial<ApostilaConfig> }
  | { type: 'SET_PAGES'; payload: ApostilaPage[] }
  | { type: 'UPDATE_PAGE'; payload: ApostilaPage }
  | { type: 'DELETE_PAGE'; payload: string }
  | { type: 'DUPLICATE_PAGE'; payload: string }
  | { type: 'ADD_PAGE'; payload: ApostilaPage }
  | { type: 'REORDER_PAGES'; payload: ApostilaPage[] }
  | { type: 'SET_FINAL_CHECK'; payload: FinalCheck }
  | { type: 'SET_PROJECT'; payload: ApostilaProject }
  | { type: 'SET_EDITING_PAGE'; payload: string | null }
  | { type: 'RESET' };

const defaultConfig: ApostilaConfig = {
  courseName: 'Meu Curso',
  moduleName: 'Módulo 1',
  moduleNumber: 1,
  professorName: '',
  brandName: '',
  subtitle: '',
  mainTopic: '',
  targetAudience: '',
  studentLevel: 'iniciante',
  courseType: 'curso_livre',
  visualTheme: 'luxo_dourado',
};

const initialState: AppState = {
  currentStep: 'home',
  uploadState: { file: null, pastedText: '', progress: 0, status: 'idle' },
  rawContent: [],
  coverageReport: null,
  traceability: [],
  config: defaultConfig,
  pages: [],
  finalCheck: null,
  currentProject: null,
  editingPageId: null,
};

function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SET_STEP':
      return { ...state, currentStep: action.payload };
    case 'SET_UPLOAD_STATE':
      return { ...state, uploadState: { ...state.uploadState, ...action.payload } };
    case 'SET_RAW_CONTENT':
      return { ...state, rawContent: action.payload };
    case 'SET_COVERAGE_REPORT':
      return { ...state, coverageReport: action.payload };
    case 'SET_TRACEABILITY':
      return { ...state, traceability: action.payload };
    case 'SET_CONFIG':
      return { ...state, config: { ...state.config, ...action.payload } };
    case 'SET_PAGES':
      return { ...state, pages: action.payload };
    case 'UPDATE_PAGE':
      return {
        ...state,
        pages: state.pages.map(p => (p.id === action.payload.id ? action.payload : p)),
      };
    case 'DELETE_PAGE':
      return { ...state, pages: state.pages.filter(p => p.id !== action.payload) };
    case 'DUPLICATE_PAGE': {
      const pageToDup = state.pages.find(p => p.id === action.payload);
      if (!pageToDup) return state;
      const newPage = {
        ...pageToDup,
        id: Date.now().toString(36) + Math.random().toString(36).substr(2),
        title: pageToDup.title + ' (cópia)',
        order: pageToDup.order + 0.5,
      };
      const newPages = [...state.pages, newPage].sort((a, b) => a.order - b.order);
      return { ...state, pages: newPages };
    }
    case 'ADD_PAGE':
      return { ...state, pages: [...state.pages, action.payload].sort((a, b) => a.order - b.order) };
    case 'REORDER_PAGES':
      return { ...state, pages: action.payload };
    case 'SET_FINAL_CHECK':
      return { ...state, finalCheck: action.payload };
    case 'SET_PROJECT':
      return {
        ...state,
        currentProject: action.payload,
        config: action.payload.config,
        pages: action.payload.pages,
        rawContent: action.payload.rawContent,
        traceability: action.payload.traceability,
        coverageReport: action.payload.coverageReport || null,
      };
    case 'SET_EDITING_PAGE':
      return { ...state, editingPageId: action.payload };
    case 'RESET':
      return initialState;
    default:
      return state;
  }
}

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
}>({ state: initialState, dispatch: () => {} });

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
