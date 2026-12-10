export type AppLanguage = 'pt-BR' | 'es' | 'en';

export type GenerationMode = 'external' | 'integrated'; // external = Semi-Automático, integrated = 100% Automático

export type BookletCategory = 'school' | 'general' | 'music';

export type ContentOrigin = 'scratch' | 'material';

export type IllustrationStyle =
  | 'hand_drawn'
  | 'semi_realistic'
  | 'editorial_premium'
  | 'pixar_3d'
  | 'coloring_bw';

export type TitleStyle =
  | 'auto'
  | 'textbook'
  | 'hand_lettering'
  | 'editorial_bold'
  | 'minimalist';

export type ContentModel =
  | 'other'
  | 'coloring'
  | 'comics'
  | 'biblical'
  | 'fitness'
  | 'exams'
  | 'physiotherapy'
  | 'nutrition'
  | 'radiology'
  | 'mathematics';

export type StudySheetType =
  | 'ficha_estudo'
  | 'resumo_visual'
  | 'infografico'
  | 'ficha_revisao'
  | 'atividade_ilustrada';

export type CoverType = 'cover' | 'creative';

export interface MusicConfig {
  format: 'illustrated' | 'sheet_music';
  instrument: string;
  level: 'Iniciante' | 'Intermediário' | 'Avançado';
  visual: 'playful' | 'clean';
  notationType: 'staff' | 'tablature' | 'chords' | 'rhythmic';
  clef: 'Sol' | 'Fá' | 'Dó na terceira linha' | 'Percussão';
  timeSignature: string;
  keySignature: string;
  tempo: string;
  notesReference: string;
}

export interface BookletFormState {
  category: BookletCategory;
  theme: string;
  subject: string;
  educationLevel: string;
  grade: string;
  pageCount: number;
  contentModel: ContentModel;
  targetAudience: string;
  objective: string;
  guidelines: string;
  includeExercises: boolean;
  origin: ContentOrigin;
  rawMaterialText: string;
  pageTopicsText: string;
  pageDetails: string[];
  illustrationStyle: IllustrationStyle;
  titleStyle: TitleStyle;
  materialLanguage: AppLanguage;
  personalizeWithMedia: boolean;
  personalizationType: 'photo' | 'logo';
  personalizationDataUrl?: string;
  music: MusicConfig;
}

export interface GeneratedPageItem {
  pageNumber: number;
  title: string;
  summary: string;
  prompt: string;
  imageDataUrl?: string;
  status: 'pending' | 'generating' | 'done' | 'error';
}

export interface HistoryMaterial {
  id: string;
  kind: 'apostila' | 'ficha' | 'capa';
  mode: GenerationMode;
  title: string;
  subtitle: string;
  createdAt: string;
  pages: GeneratedPageItem[];
  formSnapshot?: Partial<BookletFormState>;
}

export interface SavedPdfItem {
  id: string;
  name: string;
  pageCount: number;
  createdAt: string;
  sizeLabel: string;
  dataUrl: string; // base64 PDF
}

export interface FavoritePromptItem {
  id: string;
  title: string;
  categoryLabel: string;
  prompt: string;
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  role: string;
  credits: number;
}

export interface AiSettings {
  provider: 'local' | 'gemini' | 'openai';
  geminiApiKey: string;
  openaiApiKey: string;
  geminiModel: string;
}

export type AppRoute =
  | 'login'
  | 'apostila'
  | 'generator'
  | 'cover-generator'
  | 'historico'
  | 'favoritos'
  | 'tutoriais'
  | 'outros-produtos'
  | 'conta';
