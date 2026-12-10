import type { AppLanguage } from '../types';

export const LANGUAGE_LABELS: Record<AppLanguage, string> = {
  'pt-BR': 'Português do Brasil',
  es: 'Español',
  en: 'English',
};

interface Dictionary {
  appName: string;
  workspaceGroup: string;
  bookletTypeGroup: string;
  supportAccountGroup: string;
  semiAuto: string;
  fullAuto: string;
  studySheets: string;
  coversCreatives: string;
  history: string;
  favorites: string;
  schoolBooklet: string;
  anySubject: string;
  extraTools: string;
  tutorials: string;
  myAccount: string;
  appLanguage: string;
  notices: string;
  noNotices: string;
  breadcrumbRoot: string;
  logout: string;
}

export const I18N: Record<AppLanguage, Dictionary> = {
  'pt-BR': {
    appName: 'RCS Prime Apostila Visual',
    workspaceGroup: 'SEU ESPAÇO DE CRIAÇÃO',
    bookletTypeGroup: 'TIPO DE APOSTILA',
    supportAccountGroup: 'SUPORTE E CONTA',
    semiAuto: 'Gerador Semi-Automático',
    fullAuto: 'Gerador 100% Automático',
    studySheets: 'Fichas de estudo',
    coversCreatives: 'Capas / Criativos',
    history: 'Histórico',
    favorites: 'Favoritos',
    schoolBooklet: 'Apostila escolar',
    anySubject: 'Qualquer assunto',
    extraTools: 'Ferramentas Extras',
    tutorials: 'Tutoriais',
    myAccount: 'Minha conta',
    appLanguage: 'Idioma do aplicativo',
    notices: 'Seus avisos',
    noNotices: 'Nenhum aviso pendente no momento.',
    breadcrumbRoot: 'Seu espaço de criação',
    logout: 'Sair',
  },
  es: {
    appName: 'RCS Prime Cartilla Visual',
    workspaceGroup: 'TU ESPACIO DE CREACIÓN',
    bookletTypeGroup: 'TIPO DE CARTILLA',
    supportAccountGroup: 'SOPORTE Y CUENTA',
    semiAuto: 'Generador Semi-Automático',
    fullAuto: 'Generador 100% Automático',
    studySheets: 'Fichas de estudio',
    coversCreatives: 'Portadas / Creativos',
    history: 'Historial',
    favorites: 'Favoritos',
    schoolBooklet: 'Cartilla escolar',
    anySubject: 'Cualquier tema',
    extraTools: 'Herramientas Extras',
    tutorials: 'Tutoriales',
    myAccount: 'Mi cuenta',
    appLanguage: 'Idioma de la aplicación',
    notices: 'Tus avisos',
    noNotices: 'No hay avisos pendientes.',
    breadcrumbRoot: 'Tu espacio de creación',
    logout: 'Salir',
  },
  en: {
    appName: 'RCS Prime Visual Workbook',
    workspaceGroup: 'YOUR WORKSPACE',
    bookletTypeGroup: 'WORKBOOK TYPE',
    supportAccountGroup: 'SUPPORT & ACCOUNT',
    semiAuto: 'Semi-Automatic Generator',
    fullAuto: '100% Automatic Generator',
    studySheets: 'Study Sheets',
    coversCreatives: 'Covers / Creatives',
    history: 'History',
    favorites: 'Favorites',
    schoolBooklet: 'School workbook',
    anySubject: 'Any subject',
    extraTools: 'Extra Tools',
    tutorials: 'Tutorials',
    myAccount: 'My account',
    appLanguage: 'App language',
    notices: 'Notifications',
    noNotices: 'No pending notifications.',
    breadcrumbRoot: 'Your workspace',
    logout: 'Sign out',
  },
};
