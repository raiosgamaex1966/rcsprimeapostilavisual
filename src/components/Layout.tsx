import React, { useState } from 'react';
import {
  Bell,
  BookOpen,
  Copy,
  FileImage,
  FolderHeart,
  Globe,
  GraduationCap,
  HelpCircle,
  History,
  LayoutGrid,
  Menu,
  MessageCircle,
  PlayCircle,
  Sparkles,
  User,
  Wand2,
  X,
} from 'lucide-react';
import { I18N, LANGUAGE_LABELS } from '../lib/i18n';
import type { AppLanguage, AppRoute, BookletCategory, GenerationMode, UserProfile } from '../types';
import { Logo } from './Logo';

interface LayoutProps {
  route: AppRoute;
  mode: GenerationMode;
  categoryShortcut?: BookletCategory;
  language: AppLanguage;
  user: UserProfile;
  onNavigate: (route: AppRoute, opts?: { mode?: GenerationMode; category?: BookletCategory }) => void;
  onLanguageChange: (lang: AppLanguage) => void;
  children: React.ReactNode;
}

const HELP_TEXTS: Record<string, string> = {
  semiAuto: 'Gera prompts completos e gratuitos para você copiar e colar em IAs externas como Google Flow, Gemini ou ChatGPT.',
  fullAuto: 'Gera as páginas visuais diretamente aqui na plataforma, página por página ou em lote.',
  studySheets: 'Crie fichas de estudo, resumos visuais, infográficos e atividades ilustradas com suporte à BNCC.',
  covers: 'Crie capas profissionais de apostilas ou criativos para divulgação de aulas e cursos.',
  history: 'Acesse todas as apostilas geradas, rascunhos, PDFs montados e prompts salvos.',
  favorites: 'Seus prompts favoritos salvos para reutilizar rapidamente a qualquer momento.',
  school: 'Atalho direto para criar apostila escolar com disciplina, nível de ensino e série.',
  general: 'Atalho para criar apostila sobre qualquer assunto (Radiologia, Concursos, Quadrinhos, etc.).',
  extras: 'Modelos prontos e ferramentas exclusivas do RCS Prime para Matemática e Radiologia Médica.',
  tutorials: 'Videoaulas passo a passo, incluindo os vídeos de referência e links das IAs externas.',
  account: 'Gerencie seus dados, idioma, créditos e configure sua chave de IA (Gemini ou OpenAI).',
};

export const Layout: React.FC<LayoutProps> = ({
  route,
  mode,
  language,
  user,
  onNavigate,
  onLanguageChange,
  children,
}) => {
  const t = I18N[language];
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [noticesOpen, setNoticesOpen] = useState(false);
  const [helpModal, setHelpModal] = useState<{ title: string; text: string } | null>(null);

  const initials = user.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() || '')
    .join('');

  const pageTitle = (() => {
    if (route === 'apostila') return mode === 'external' ? t.semiAuto : t.fullAuto;
    if (route === 'generator') return t.studySheets;
    if (route === 'cover-generator') return t.coversCreatives;
    if (route === 'historico') return t.history;
    if (route === 'favoritos') return t.favorites;
    if (route === 'outros-produtos') return t.extraTools;
    if (route === 'tutoriais') return t.tutorials;
    if (route === 'conta') return t.myAccount;
    return t.semiAuto;
  })();

  const NavItem = ({
    active,
    icon: Icon,
    label,
    helpKey,
    onClick,
  }: {
    active?: boolean;
    icon: React.ElementType;
    label: string;
    helpKey: string;
    onClick: () => void;
  }) => (
    <div className="flex items-center gap-1">
      <button
        type="button"
        onClick={() => {
          onClick();
          setMobileMenuOpen(false);
        }}
        className={`flex-1 flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-all cursor-pointer ${
          active
            ? 'bg-[#ede9fe] text-[#5528b8] border border-[#c4b5fd] shadow-xs'
            : 'text-slate-700 hover:bg-slate-100 border border-transparent'
        }`}
      >
        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#6633d9]' : 'text-slate-500'}`} />
        <span className="truncate">{label}</span>
      </button>
      <button
        type="button"
        title={`Ajuda: ${label}`}
        onClick={() => setHelpModal({ title: label, text: HELP_TEXTS[helpKey] || '' })}
        className="p-1.5 rounded-full text-slate-400 hover:text-[#6633d9] hover:bg-violet-50 transition-colors cursor-pointer shrink-0"
        aria-label={`Ajuda: ${label}`}
      >
        <HelpCircle className="w-4 h-4" />
      </button>
    </div>
  );

  const sidebarContent = (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/80 w-72">
      <div className="p-4 border-b border-slate-100 flex items-center justify-between">
        <button
          type="button"
          onClick={() => onNavigate('apostila', { mode: 'external' })}
          className="cursor-pointer text-left"
        >
          <Logo />
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        {/* Grupo 1 */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            {t.workspaceGroup}
          </p>
          <div className="space-y-1">
            <NavItem
              active={route === 'apostila' && mode === 'external'}
              icon={Copy}
              label={t.semiAuto}
              helpKey="semiAuto"
              onClick={() => onNavigate('apostila', { mode: 'external' })}
            />
            <NavItem
              active={route === 'apostila' && mode === 'integrated'}
              icon={Wand2}
              label={t.fullAuto}
              helpKey="fullAuto"
              onClick={() => onNavigate('apostila', { mode: 'integrated' })}
            />
            <NavItem
              active={route === 'generator'}
              icon={FileImage}
              label={t.studySheets}
              helpKey="studySheets"
              onClick={() => onNavigate('generator')}
            />
            <NavItem
              active={route === 'cover-generator'}
              icon={Sparkles}
              label={t.coversCreatives}
              helpKey="covers"
              onClick={() => onNavigate('cover-generator')}
            />
            <NavItem
              active={route === 'historico'}
              icon={History}
              label={t.history}
              helpKey="history"
              onClick={() => onNavigate('historico')}
            />
            <NavItem
              active={route === 'favoritos'}
              icon={FolderHeart}
              label={t.favorites}
              helpKey="favorites"
              onClick={() => onNavigate('favoritos')}
            />
          </div>
        </div>

        {/* Grupo 2 */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            {t.bookletTypeGroup}
          </p>
          <div className="space-y-1">
            <NavItem
              icon={GraduationCap}
              label={t.schoolBooklet}
              helpKey="school"
              onClick={() => onNavigate('apostila', { mode, category: 'school' })}
            />
            <NavItem
              icon={Globe}
              label={t.anySubject}
              helpKey="general"
              onClick={() => onNavigate('apostila', { mode, category: 'general' })}
            />
          </div>
        </div>

        {/* Grupo 3 */}
        <div>
          <p className="px-3 mb-2 text-[11px] font-bold tracking-wider text-slate-400 uppercase">
            {t.supportAccountGroup}
          </p>
          <div className="space-y-1">
            <NavItem
              active={route === 'outros-produtos'}
              icon={LayoutGrid}
              label={t.extraTools}
              helpKey="extras"
              onClick={() => onNavigate('outros-produtos')}
            />
            <NavItem
              active={route === 'tutoriais'}
              icon={PlayCircle}
              label={t.tutorials}
              helpKey="tutorials"
              onClick={() => onNavigate('tutoriais')}
            />
            <NavItem
              active={route === 'conta'}
              icon={User}
              label={t.myAccount}
              helpKey="account"
              onClick={() => onNavigate('conta')}
            />
          </div>
        </div>
      </div>

      {/* Rodapé da sidebar com identificação RCS Prime */}
      <div className="p-3 border-t border-slate-100 bg-violet-50/50">
        <div className="flex items-center gap-2.5 px-2 py-1.5">
          <BookOpen className="w-4 h-4 text-[#6633d9] shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-800 truncate">Edição RCS Prime</p>
            <p className="text-[11px] text-slate-500 truncate">Todas as Matérias &amp; ENEM</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[#f6f4fc]">
      {/* Sidebar Desktop */}
      <aside className="hidden lg:block shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Drawer Mobile */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 h-full">{sidebarContent}</div>
        </div>
      )}

      {/* Área principal */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Topbar */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200/80 px-4 lg:px-8 h-16 flex items-center justify-between gap-3">
          {/* Esquerda: Mobile Menu + Logo ou Breadcrumb Desktop */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-700 hover:bg-slate-100 text-sm font-medium"
            >
              <Menu className="w-5 h-5" />
              <span>Menu</span>
            </button>

            <div className="lg:hidden">
              <Logo compact />
            </div>

            <div className="hidden lg:flex items-center gap-2 text-sm text-slate-500 truncate">
              <span>{t.breadcrumbRoot}</span>
              <span>/</span>
              <span className="font-semibold text-slate-900">{pageTitle}</span>
            </div>
          </div>

          {/* Direita: Idioma + Sino + Usuário */}
          <div className="flex items-center gap-2 sm:gap-3">
            <select
              aria-label={t.appLanguage}
              value={language}
              onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
              className="text-xs sm:text-sm border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 cursor-pointer"
            >
              {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
                <option key={code} value={code}>
                  {label}
                </option>
              ))}
            </select>

            {/* Sino de Avisos */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNoticesOpen((v) => !v)}
                className="relative p-2 rounded-full text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label={t.notices}
              >
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                  1
                </span>
              </button>

              {noticesOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-200 p-4 z-50">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-slate-900">{t.notices}</h3>
                    <button
                      type="button"
                      onClick={() => setNoticesOpen(false)}
                      className="text-slate-400 hover:text-slate-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="p-3 rounded-xl bg-violet-50 border border-violet-100 text-xs text-slate-700 space-y-1">
                    <p className="font-semibold text-[#6633d9]">
                      Bem-vindo ao RCS Prime Apostila Visual!
                    </p>
                    <p>
                      Modelos otimizados para <strong>Matemática</strong> e{' '}
                      <strong>Radiologia Médica</strong> já estão liberados no seu espaço de criação.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Perfil */}
            <button
              type="button"
              onClick={() => onNavigate('conta')}
              className="flex items-center gap-2 pl-1 pr-2 py-1 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
            >
              <span className="w-8 h-8 rounded-full bg-[#ede9fe] text-[#6633d9] font-bold text-xs flex items-center justify-center">
                {initials || 'RC'}
              </span>
              <span className="hidden sm:inline text-sm font-medium text-slate-800 max-w-[140px] truncate">
                {user.name.split(' ')[0]}
              </span>
            </button>
          </div>
        </header>

        {/* Barra de acessos rápidos Mobile */}
        <div className="lg:hidden grid grid-cols-2 gap-2 px-4 pt-3">
          <button
            type="button"
            onClick={() => onNavigate('tutoriais')}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-[#6633d9] shadow-2xs"
          >
            <PlayCircle className="w-4 h-4" />
            <span>{t.tutorials}</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('outros-produtos')}
            className="flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl bg-white border border-slate-200 text-sm font-medium text-[#6633d9] shadow-2xs"
          >
            <LayoutGrid className="w-4 h-4" />
            <span>{t.extraTools}</span>
          </button>
        </div>

        {/* Conteúdo da página */}
        <main className="flex-1 px-4 lg:px-8 py-6 max-w-6xl w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Barra fixa inferior Mobile */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white border-t border-slate-200 grid grid-cols-4 h-16">
        <button
          type="button"
          onClick={() => onNavigate('apostila', { mode: 'external' })}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            route === 'apostila' && mode === 'external' ? 'text-[#6633d9]' : 'text-slate-500'
          }`}
        >
          <Copy className="w-5 h-5" />
          <span>Semi-Auto</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('apostila', { mode: 'integrated' })}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            route === 'apostila' && mode === 'integrated' ? 'text-[#6633d9]' : 'text-slate-500'
          }`}
        >
          <Wand2 className="w-5 h-5" />
          <span>Automático</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('historico')}
          className={`flex flex-col items-center justify-center gap-1 text-[11px] font-medium ${
            route === 'historico' ? 'text-[#6633d9]' : 'text-slate-500'
          }`}
        >
          <History className="w-5 h-5" />
          <span>Histórico</span>
        </button>
        <button
          type="button"
          onClick={() => setMobileMenuOpen(true)}
          className="flex flex-col items-center justify-center gap-1 text-[11px] font-medium text-slate-500"
        >
          <Menu className="w-5 h-5" />
          <span>Menu</span>
        </button>
      </nav>

      {/* Botão flutuante de Suporte / Dicas rápidas */}
      <button
        type="button"
        onClick={() =>
          setHelpModal({
            title: 'Suporte RCS Prime Apostila Visual',
            text: 'Precisa de ajuda? Acesse a aba Tutoriais para ver os vídeos passo a passo ou configure sua chave Gemini/OpenAI em Minha Conta para gerar imagens com IA diretamente no modo 100% Automático.',
          })
        }
        title="Suporte e Ajuda"
        className="hidden sm:flex fixed bottom-6 right-6 z-20 w-13 h-13 rounded-full bg-[#22c55e] hover:bg-[#16a34a] text-white shadow-lg items-center justify-center transition-transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-6 h-6" />
      </button>

      {/* Modal de Ajuda */}
      {helpModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl border border-slate-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <HelpCircle className="w-5 h-5 text-[#6633d9]" />
                {helpModal.title}
              </h3>
              <button
                type="button"
                onClick={() => setHelpModal(null)}
                className="p-1 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-slate-600 leading-relaxed">{helpModal.text}</p>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setHelpModal(null)}
                className="px-4 py-2 rounded-xl bg-[#6633d9] text-white text-sm font-semibold hover:bg-[#5528b8] cursor-pointer"
              >
                Entendi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
