import type {
  AiSettings,
  AppLanguage,
  FavoritePromptItem,
  HistoryMaterial,
  SavedPdfItem,
  UserProfile,
} from '../types';

const KEYS = {
  AUTH: 'rcs_prime_logged_in',
  USER: 'rcs_prime_user',
  LANG: 'rcs_prime_lang',
  HISTORY: 'rcs_prime_history',
  DRAFTS: 'rcs_prime_drafts',
  PDFS: 'rcs_prime_pdfs',
  FAVORITES: 'rcs_prime_favorites',
  AI: 'rcs_prime_ai_settings',
};

export const DEFAULT_USER: UserProfile = {
  name: 'Robson Cordeiro dos Santos',
  email: 'robsoncordeiro1966@gmail.com',
  role: 'Professor de Matemática & Instrutor de Radiologia Médica',
  credits: 1000,
};

export const DEFAULT_AI_SETTINGS: AiSettings = {
  provider: 'local',
  geminiApiKey: '',
  openaiApiKey: '',
  geminiModel: 'gemini-2.5-flash',
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Caso o armazenamento local atinja o limite de cota
  }
}

export const storage = {
  isLoggedIn(): boolean {
    return localStorage.getItem(KEYS.AUTH) === 'true';
  },
  setLoggedIn(val: boolean): void {
    localStorage.setItem(KEYS.AUTH, val ? 'true' : 'false');
  },
  getUser(): UserProfile {
    return readJson<UserProfile>(KEYS.USER, DEFAULT_USER);
  },
  saveUser(user: UserProfile): void {
    writeJson(KEYS.USER, user);
  },
  getLanguage(): AppLanguage {
    const lang = localStorage.getItem(KEYS.LANG) as AppLanguage | null;
    return lang || 'pt-BR';
  },
  setLanguage(lang: AppLanguage): void {
    localStorage.setItem(KEYS.LANG, lang);
  },
  getHistory(): HistoryMaterial[] {
    return readJson<HistoryMaterial[]>(KEYS.HISTORY, []);
  },
  saveHistoryItem(item: HistoryMaterial): void {
    const list = this.getHistory();
    const filtered = list.filter((x) => x.id !== item.id);
    writeJson(KEYS.HISTORY, [item, ...filtered]);
  },
  deleteHistoryItem(id: string): void {
    const list = this.getHistory().filter((x) => x.id !== id);
    writeJson(KEYS.HISTORY, list);
  },
  getDrafts(): HistoryMaterial[] {
    return readJson<HistoryMaterial[]>(KEYS.DRAFTS, []);
  },
  saveDraft(item: HistoryMaterial): void {
    const list = this.getDrafts().filter((x) => x.id !== item.id);
    writeJson(KEYS.DRAFTS, [item, ...list]);
  },
  deleteDraft(id: string): void {
    writeJson(
      KEYS.DRAFTS,
      this.getDrafts().filter((x) => x.id !== id)
    );
  },
  getPdfs(): SavedPdfItem[] {
    return readJson<SavedPdfItem[]>(KEYS.PDFS, []);
  },
  savePdf(pdf: SavedPdfItem): void {
    const list = this.getPdfs().filter((x) => x.id !== pdf.id);
    writeJson(KEYS.PDFS, [pdf, ...list]);
  },
  deletePdf(id: string): void {
    writeJson(
      KEYS.PDFS,
      this.getPdfs().filter((x) => x.id !== id)
    );
  },
  getFavorites(): FavoritePromptItem[] {
    return readJson<FavoritePromptItem[]>(KEYS.FAVORITES, []);
  },
  toggleFavorite(item: FavoritePromptItem): boolean {
    const list = this.getFavorites();
    const exists = list.some((x) => x.prompt === item.prompt);
    if (exists) {
      writeJson(
        KEYS.FAVORITES,
        list.filter((x) => x.prompt !== item.prompt)
      );
      return false;
    } else {
      writeJson(KEYS.FAVORITES, [item, ...list]);
      return true;
    }
  },
  removeFavorite(id: string): void {
    writeJson(
      KEYS.FAVORITES,
      this.getFavorites().filter((x) => x.id !== id)
    );
  },
  getAiSettings(): AiSettings {
    return readJson<AiSettings>(KEYS.AI, DEFAULT_AI_SETTINGS);
  },
  saveAiSettings(settings: AiSettings): void {
    writeJson(KEYS.AI, settings);
  },
};
