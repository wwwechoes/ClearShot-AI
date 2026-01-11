
export enum ExplanationMode {
  SIMPLE = 'Simple',
  DETAILED = 'Detailed',
  STEP_BY_STEP = 'Step-by-Step',
  ULTRA_SHORT = 'Ultra-Short',
  ACTION = 'Action Mode'
}

export enum DifficultyLevel {
  BEGINNER = 'Beginner',
  INTERMEDIATE = 'Intermediate',
  ADVANCED = 'Advanced'
}

export enum Category {
  MATH = 'Math',
  TECH_ERROR = 'Tech Error',
  INSTRUCTIONS = 'Instructions',
  SETTINGS = 'Settings',
  FORMS = 'Forms',
  GENERAL = 'General',
  ALGEBRA = 'Algebra',
  PHYSICS = 'Physics'
}

export type ConfidenceLevel = 'High' | 'Medium' | 'Low';

export interface BoundingBox {
  ymin: number;
  xmin: number;
  ymax: number;
  xmax: number;
}

export interface ImportantArea {
  label: string;
  description: string;
  box?: BoundingBox; // Normalized 0-1000
}

export interface AnalysisResult {
  summary: string;
  autoSummary: string;
  meaning: string;
  nextSteps: string[];
  importantAreas: ImportantArea[];
  category: Category;
  confidence: ConfidenceLevel;
  confidenceWarning?: string;
  detectedSensitiveInfo: string[];
  mistakeDetection?: string;
  practiceProblem?: {
    question: string;
    solution: string;
    difficulty: string;
  };
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
}

export interface HistoryItem {
  id: string;
  image: string;
  result: AnalysisResult;
  timestamp: number;
  chatHistory: ChatMessage[];
}

export interface AppState {
  user: User | null;
  image: string | null;
  analyzing: boolean;
  result: AnalysisResult | null;
  error: string | null;
  mode: ExplanationMode;
  difficulty: DifficultyLevel;
  language: string;
  history: HistoryItem[];
  chatHistory: ChatMessage[];
  chatting: boolean;
  selection: BoundingBox | null;
}

export interface User {
  id: string;
  email: string;
  name: string;
  photo?: string;
}
