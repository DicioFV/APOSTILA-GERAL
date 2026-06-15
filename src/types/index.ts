// ========================================
// TIPOS PRINCIPAIS DO PROJETO
// Apostila IA Premium
// ========================================

/** Tipos de arquivo que o sistema aceita */
export type FileType = 'pdf' | 'txt' | 'docx' | 'image' | 'text';

/** Níveis de dificuldade */
export type StudentLevel = 'iniciante' | 'intermediario' | 'avancado';

/** Tipos de curso */
export type CourseType =
  | 'violao'
  | 'teclado'
  | 'piano'
  | 'canto'
  | 'teoria_musical'
  | 'harpa_crista'
  | 'devocional'
  | 'curso_gospel'
  | 'curso_livre'
  | 'personalizado';

/** Temas visuais disponíveis */
export type VisualTheme =
  | 'luxo_dourado'
  | 'preto_premium'
  | 'azul_royal'
  | 'branco_elegante'
  | 'gospel_worship'
  | 'feminino_delicado'
  | 'infantil_colorido'
  | 'minimalista_moderno'
  | 'conservatorio'
  | 'curso_online_premium';

/** Status da análise do arquivo */
export type AnalysisStatus = 'idle' | 'uploading' | 'analyzing' | 'extracting' | 'structuring' | 'complete' | 'error';

/** Bloco de conteúdo extraído */
export interface ContentBlock {
  id: string;
  type: 'title' | 'subtitle' | 'paragraph' | 'list' | 'table' | 'image' | 'exercise' | 'note' | 'tip' | 'chord' | 'scale' | 'bible_verse' | 'highlight';
  content: string;
  rawContent?: string;
  items?: string[];
  tableData?: string[][];
  imageUrl?: string;
  order: number;
  sourceFile?: string;
  sourcePage?: number;
  confidence?: number;
}

/** Relatório de cobertura do arquivo */
export interface CoverageReport {
  fileName: string;
  fileType: string;
  fileSize: number;
  totalPages?: number;
  imagesFound: number;
  tablesFound: number;
  textBlocksExtracted: number;
  titlesIdentified: string[];
  importantTopics: string[];
  convertedPages: string[];
  observations: string[];
  unreadableContent: string[];
  qualityAlerts: string[];
  coveragePercentage: number;
}

/** Tabela de rastreabilidade */
export interface TraceabilityItem {
  id: string;
  sourceContent: string;
  sourceLocation: string;
  destinationPage: string;
  destinationSection: string;
  status: 'included' | 'reorganized' | 'observation' | 'appendix' | 'unreadable';
  notes?: string;
}

/** Configuração da apostila */
export interface ApostilaConfig {
  courseName: string;
  moduleName: string;
  moduleNumber: number;
  professorName: string;
  brandName: string;
  subtitle: string;
  mainTopic: string;
  targetAudience: string;
  studentLevel: StudentLevel;
  courseType: CourseType;
  visualTheme: VisualTheme;
}

/** Tipo de página da apostila */
export type PageType =
  | 'cover'
  | 'welcome'
  | 'how_to_use'
  | 'table_of_contents'
  | 'module_intro'
  | 'objectives'
  | 'content'
  | 'explanation'
  | 'highlight_box'
  | 'teacher_tip'
  | 'exercise'
  | 'activity'
  | 'review'
  | 'checklist'
  | 'answer_key'
  | 'glossary'
  | 'conclusion'
  | 'cta';

/** Página da apostila */
export interface ApostilaPage {
  id: string;
  type: PageType;
  title: string;
  order: number;
  blocks: ContentBlock[];
  headerText?: string;
  footerText?: string;
  pageNumber?: number;
}

/** Projeto da apostila */
export interface ApostilaProject {
  id: string;
  createdAt: string;
  updatedAt: string;
  config: ApostilaConfig;
  pages: ApostilaPage[];
  coverageReport?: CoverageReport;
  traceability: TraceabilityItem[];
  finalCheck?: FinalCheck;
  rawContent: ContentBlock[];
}

/** Conferência final */
export interface FinalCheck {
  totalPages: number;
  totalLessons: number;
  totalExercises: number;
  totalImages: number;
  pendingImages: number;
  hasAnswerKey: boolean;
  hasConclusion: boolean;
  hasTableOfContents: boolean;
  allPagesHaveFooter: boolean;
  longTexts: string[];
  emptyPages: string[];
  unusedContent: string[];
  suggestions: string[];
  isReady: boolean;
}

/** Estado de upload */
export interface UploadState {
  file: File | null;
  pastedText: string;
  progress: number;
  status: AnalysisStatus;
  error?: string;
}

/** Etapas da aplicação */
export type AppStep = 'home' | 'upload' | 'analysis' | 'config' | 'preview' | 'editor' | 'export' | 'models';
