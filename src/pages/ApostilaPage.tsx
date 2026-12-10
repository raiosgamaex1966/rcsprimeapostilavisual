import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Copy,
  Download,
  FilePlus,
  FileText,
  Globe,
  GraduationCap,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  Music,
  PlayCircle,
  Sparkles,
  Upload,
  Wand2,
} from 'lucide-react';
import mammoth from 'mammoth';
import { MontarPdfTab, type PdfImagePage } from '../components/MontarPdfTab';
import { LANGUAGE_LABELS } from '../lib/i18n';
import { buildPromptsPdf } from '../lib/pdfBuilder';
import {
  buildBookletPages,
  CONTENT_MODELS,
  EDUCATION_LEVEL_OPTIONS,
  ILLUSTRATION_STYLES,
  SUBJECT_OPTIONS,
  suggestPageDetailsLocal,
  suggestPageTopicsLocal,
  TITLE_STYLES,
} from '../lib/promptEngine';
import { storage } from '../lib/storage';
import { renderLocalVisualPage } from '../lib/visualRenderer';
import type {
  AppLanguage,
  AppRoute,
  BookletCategory,
  BookletFormState,
  ContentModel,
  GeneratedPageItem,
  GenerationMode,
  IllustrationStyle,
  TitleStyle,
  UserProfile,
} from '../types';

interface ApostilaPageProps {
  mode: GenerationMode;
  initialCategory?: BookletCategory;
  user: UserProfile;
  onUserUpdate: (u: UserProfile) => void;
  onNavigate: (route: AppRoute, opts?: { mode?: GenerationMode }) => void;
}

const DEFAULT_FORM: BookletFormState = {
  category: 'school',
  theme: '',
  subject: 'Matemática',
  educationLevel: 'Médio',
  grade: '',
  pageCount: 8,
  contentModel: 'other',
  targetAudience: '',
  objective: '',
  guidelines: '',
  includeExercises: true,
  origin: 'scratch',
  rawMaterialText: '',
  pageTopicsText: '',
  pageDetails: [],
  illustrationStyle: 'editorial_premium',
  titleStyle: 'auto',
  materialLanguage: 'pt-BR',
  personalizeWithMedia: false,
  personalizationType: 'photo',
  music: {
    format: 'illustrated',
    instrument: 'Violão',
    level: 'Iniciante',
    visual: 'playful',
    notationType: 'staff',
    clef: 'Sol',
    timeSignature: '4/4',
    keySignature: '',
    tempo: '',
    notesReference: '',
  },
};

export const ApostilaPage: React.FC<ApostilaPageProps> = ({
  mode,
  initialCategory,
  user,
  onUserUpdate,
  onNavigate,
}) => {
  const [activeTab, setActiveTab] = useState<'create' | 'pdf'>('create');
  const [form, setForm] = useState<BookletFormState>(() => ({
    ...DEFAULT_FORM,
    category: initialCategory || 'school',
  }));
  const [manualPlan, setManualPlan] = useState(false);
  const [planningLoading, setPlanningLoading] = useState(false);
  const [generatedPages, setGeneratedPages] = useState<GeneratedPageItem[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [favoritedPrompts, setFavoritedPrompts] = useState<Record<string, boolean>>({});
  const [pdfSeedImages, setPdfSeedImages] = useState<PdfImagePage[]>([]);
  const [batchGenerating, setBatchGenerating] = useState(false);

  useEffect(() => {
    if (initialCategory) {
      setForm((prev) => ({ ...prev, category: initialCategory }));
    }
  }, [initialCategory]);

  const updateForm = <K extends keyof BookletFormState>(
    key: K,
    value: BookletFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleReset = () => {
    setForm({ ...DEFAULT_FORM, category: form.category });
    setGeneratedPages([]);
    setManualPlan(false);
  };

  const handleMaterialUpload = async (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    try {
      if (ext === 'txt' || ext === 'md') {
        const text = await file.text();
        updateForm('rawMaterialText', text);
      } else if (ext === 'docx') {
        const buf = await file.arrayBuffer();
        const res = await mammoth.extractRawText({ arrayBuffer: buf });
        updateForm('rawMaterialText', res.value);
      } else if (ext === 'pdf') {
        // Extração simples de texto legível ou aviso amigável
        const text = await file.text();
        const readable = text.replace(/[^\x20-\x7E\xA0-\xFF\n]/g, ' ').replace(/\s{3,}/g, '\n');
        updateForm(
          'rawMaterialText',
          readable.length > 80
            ? readable.slice(0, 12000)
            : `Arquivo PDF carregado: ${file.name}. Cole aqui os tópicos principais do seu PDF para dividir nas páginas.`
        );
      }
    } catch {
      updateForm('rawMaterialText', `Não foi possível ler ${file.name} automaticamente. Cole o texto abaixo.`);
    }
  };

  const handleMediaUpload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      updateForm('personalizationDataUrl', String(reader.result || ''));
    };
    reader.readAsDataURL(file);
  };

  const handleSuggestTopics = async () => {
    setPlanningLoading(true);
    try {
      const ai = storage.getAiSettings();
      if (ai.provider !== 'local' && (ai.geminiApiKey || ai.openaiApiKey)) {
        const apiKey = ai.provider === 'gemini' ? ai.geminiApiKey : ai.openaiApiKey;
        const prompt = `Crie exatamente ${form.pageCount} títulos curtos de páginas (um por linha, sem numeração) para uma apostila visual sobre "${
          form.theme || 'Tema Geral'
        }" (${form.category === 'school' ? `Disciplina: ${form.subject}, Nível: ${form.educationLevel}` : `Público: ${form.targetAudience || 'Geral'}`}). Idioma: ${LANGUAGE_LABELS[form.materialLanguage]}.`;
        const resp = await fetch('/api/ai/plan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ provider: ai.provider, apiKey, model: ai.geminiModel, prompt }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.text) {
            const lines = String(data.text)
              .split('\n')
              .map((l) => l.replace(/^\d+[\.\-\)]\s*/, '').trim())
              .filter(Boolean)
              .slice(0, form.pageCount);
            if (lines.length > 0) {
              const details = suggestPageDetailsLocal(lines, form);
              setForm((prev) => ({
                ...prev,
                pageTopicsText: lines.join('\n'),
                pageDetails: details,
              }));
              setManualPlan(true);
              setPlanningLoading(false);
              return;
            }
          }
        }
      }
      const topics = suggestPageTopicsLocal(form);
      const details = suggestPageDetailsLocal(topics, form);
      setForm((prev) => ({
        ...prev,
        pageTopicsText: topics.join('\n'),
        pageDetails: details,
      }));
      setManualPlan(true);
    } finally {
      setPlanningLoading(false);
    }
  };

  const handleOpenManualPlan = () => {
    const currentTopics = form.pageTopicsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const count = Math.max(1, form.pageCount || 8);
    if (currentTopics.length === 0) {
      const emptyTopics = Array.from({ length: count }, (_, i) =>
        i === 0 ? `Capa: ${form.theme.trim() || 'Minha Apostila'}` : `Página ${i + 1}`
      );
      const emptyDetails = Array.from({ length: count }, () => '');
      setForm((prev) => ({
        ...prev,
        pageTopicsText: emptyTopics.join('\n'),
        pageDetails: emptyDetails,
      }));
    }
    setManualPlan(true);
  };

  const handleUpdatePageCard = (idx: number, field: 'title' | 'detail', value: string) => {
    const topics = form.pageTopicsText.split('\n');
    const details = [...form.pageDetails];
    while (topics.length <= idx) topics.push('');
    while (details.length <= idx) details.push('');

    if (field === 'title') topics[idx] = value;
    else details[idx] = value;

    setForm((prev) => ({
      ...prev,
      pageTopicsText: topics.join('\n'),
      pageDetails: details,
    }));
  };

  const handleGenerateAllPrompts = () => {
    const pages = buildBookletPages(form);
    setGeneratedPages(pages);

    storage.saveHistoryItem({
      id: `apostila-${Date.now()}`,
      kind: 'apostila',
      mode,
      title: form.theme.trim() || `${form.subject} — Apostila Visual`,
      subtitle: `${pages.length} páginas • ${
        form.category === 'school'
          ? form.subject
          : form.category === 'music'
          ? 'Música e partituras'
          : 'Qualquer assunto'
      }`,
      createdAt: new Date().toISOString(),
      pages,
      formSnapshot: form,
    });
  };

  const handleGeneratePageImage = async (index: number) => {
    const page = generatedPages[index];
    if (!page) return;

    setGeneratedPages((prev) =>
      prev.map((p, i) => (i === index ? { ...p, status: 'generating' } : p))
    );

    const ai = storage.getAiSettings();
    let imageDataUrl = '';

    try {
      let providerToUse = ai.provider !== 'local' ? ai.provider : null;
      let apiKeyToUse =
        ai.provider === 'gemini'
          ? ai.geminiApiKey
          : ai.provider === 'openai'
          ? ai.openaiApiKey
          : '';

      if (!providerToUse) {
        const cfgResp = await fetch('/api/config/status');
        if (cfgResp.ok) {
          const cfg = await cfgResp.json();
          if (cfg.serverGeminiConfigured) providerToUse = 'gemini';
          else if (cfg.serverOpenaiConfigured) providerToUse = 'openai';
        }
      }

      if (providerToUse && (apiKeyToUse || providerToUse)) {
        const resp = await fetch('/api/ai/generate-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            provider: providerToUse,
            apiKey: apiKeyToUse || undefined,
            prompt: page.prompt,
          }),
        });
        if (resp.ok) {
          const data = await resp.json();
          if (data.imageDataUrl) {
            imageDataUrl = data.imageDataUrl;
          }
        }
      }
    } catch {
      // Faz fallback para o renderizador local
    }

    if (!imageDataUrl) {
      imageDataUrl = renderLocalVisualPage({
        bookletTitle: form.theme.trim() || 'Apostila Visual RCS Prime',
        pageTitle: page.title,
        summary: page.summary,
        pageNumber: page.pageNumber,
        totalPages: generatedPages.length,
        subject: form.category === 'school' ? form.subject : 'Material Didático',
        style: form.illustrationStyle,
      });
    }

    setGeneratedPages((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, imageDataUrl, status: 'done' } : p
      )
    );

    if (user.credits >= 10) {
      const updated = { ...user, credits: user.credits - 10 };
      onUserUpdate(updated);
      storage.saveUser(updated);
    }
  };

  const handleGenerateAllImages = async () => {
    setBatchGenerating(true);
    for (let i = 0; i < generatedPages.length; i++) {
      await handleGeneratePageImage(i);
    }
    setBatchGenerating(false);
  };

  const handleCopyPrompt = async (prompt: string, idx: number) => {
    await navigator.clipboard.writeText(prompt);
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1800);
  };

  const handleToggleFavorite = (page: GeneratedPageItem) => {
    const added = storage.toggleFavorite({
      id: `fav-${Date.now()}-${page.pageNumber}`,
      title: `${form.theme || form.subject} — Pág. ${page.pageNumber}: ${page.title}`,
      categoryLabel: form.category === 'school' ? form.subject : 'Apostila Visual',
      prompt: page.prompt,
      createdAt: new Date().toISOString(),
    });
    setFavoritedPrompts((prev) => ({ ...prev, [page.prompt]: added }));
  };

  const handleDownloadPromptsPdf = async () => {
    if (generatedPages.length === 0) return;
    const { blob } = await buildPromptsPdf(form.theme || 'Apostila Visual', generatedPages);
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prompts-${(form.theme || 'apostila').toLowerCase().replace(/\s+/g, '-')}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleSendImagesToPdfTab = () => {
    const ready = generatedPages
      .filter((p) => p.imageDataUrl)
      .map((p) => ({
        id: `gen-${p.pageNumber}-${Date.now()}`,
        name: `pagina-${p.pageNumber}.png`,
        dataUrl: p.imageDataUrl!,
      }));
    setPdfSeedImages(ready);
    setActiveTab('pdf');
  };

  const topicLinesCount = form.pageTopicsText
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean).length;

  return (
    <div className="space-y-6">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
            DO PLANEJAMENTO À PÁGINA FINAL
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
            Apostilas visuais
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Nova apostila limpa a criação atual. Os materiais salvos no histórico permanecem disponíveis.
          </p>
        </div>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#6633d9] text-sm font-semibold text-slate-800 shadow-2xs cursor-pointer self-start"
        >
          <FilePlus className="w-4 h-4 text-[#6633d9]" />
          <span>Nova apostila</span>
        </button>
      </div>

      {/* Banner do modo */}
      {mode === 'external' ? (
        <div className="rounded-2xl bg-[#ede9fe]/70 border border-[#c4b5fd] p-5 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Copy className="w-5 h-5 text-[#6633d9]" />
            <span>Você está no modo Semi-Automático</span>
            <HelpCircle className="w-4 h-4 text-slate-400" />
          </div>
          <p className="text-sm text-slate-700">
            Crie apostilas ilimitadas no modo Semi-Automático, sem custo por geração. Copie os prompts gerados e cole no Google Flow, Gemini ou ChatGPT.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('tutoriais')}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 text-sm font-semibold text-slate-800 hover:bg-slate-50 cursor-pointer"
          >
            <PlayCircle className="w-4 h-4 text-[#6633d9]" />
            <span>Assistir tutorial</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-[#ede9fe]/70 border border-[#c4b5fd] p-5 space-y-3">
          <div className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Wand2 className="w-5 h-5 text-[#6633d9]" />
            <span>Você está no modo 100% Automático</span>
            <HelpCircle className="w-4 h-4 text-slate-400" />
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-xs text-slate-500 font-medium">Saldo de créditos:</p>
              <p className="text-2xl font-extrabold text-[#6633d9]">{user.credits}</p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('conta')}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#6633d9] text-sm font-semibold text-slate-800 cursor-pointer"
            >
              Configurar Motor de IA / Créditos
            </button>
          </div>
          <p className="text-xs font-semibold text-slate-700">
            Cada página gerada utiliza 10 créditos. Sem chave de API externa, o sistema usa o Renderizador Visual Local A4 gratuitamente para teste!
          </p>
        </div>
      )}

      {/* Abas: Criar apostila | Montar PDF */}
      <div className="inline-flex p-1 rounded-2xl bg-[#ede9fe]/70 border border-[#ddd6fe]">
        <button
          type="button"
          onClick={() => setActiveTab('create')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'create'
              ? 'bg-white text-[#6633d9] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Criar apostila</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab('pdf')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all cursor-pointer ${
            activeTab === 'pdf'
              ? 'bg-white text-[#6633d9] shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>Montar PDF</span>
        </button>
      </div>

      {activeTab === 'pdf' ? (
        <MontarPdfTab
          key={pdfSeedImages.map((i) => i.id).join(',')}
          initialImages={pdfSeedImages}
          defaultName={form.theme.trim() || 'Minha apostila'}
        />
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Coluna Principal: Formulário */}
          <div className="lg:col-span-8 space-y-6">
            {/* Tipo de apostila */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-5">
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-slate-900">Tipo de apostila</h2>
                <HelpCircle className="w-4 h-4 text-slate-400" />
              </div>

              <div className="grid sm:grid-cols-3 gap-3">
                {[
                  {
                    id: 'school' as BookletCategory,
                    icon: GraduationCap,
                    title: 'Apostila escolar',
                    desc: 'Disciplina, nível de ensino e série',
                  },
                  {
                    id: 'general' as BookletCategory,
                    icon: Globe,
                    title: 'Qualquer assunto',
                    desc: 'Radiologia, concursos, cursos e mais',
                  },
                  {
                    id: 'music' as BookletCategory,
                    icon: Music,
                    title: 'Música e partituras',
                    desc: 'Instrumentos, teoria musical e pautas',
                  },
                ].map((opt) => {
                  const Icon = opt.icon;
                  const active = form.category === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateForm('category', opt.id)}
                      className={`p-3.5 rounded-2xl border-2 text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#6633d9] bg-violet-50/50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <Icon
                        className={`w-5 h-5 mb-2 ${
                          active ? 'text-[#6633d9]' : 'text-slate-500'
                        }`}
                      />
                      <p className="text-sm font-bold text-slate-900">{opt.title}</p>
                      <p className="text-xs text-slate-500 mt-0.5">{opt.desc}</p>
                    </button>
                  );
                })}
              </div>

              {/* Campos por categoria */}
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Tema do material
                  </label>
                  <input
                    type="text"
                    value={form.theme}
                    onChange={(e) => updateForm('theme', e.target.value)}
                    placeholder={
                      form.category === 'school'
                        ? 'Ex.: Equações do 2º Grau ou Incidências Radiográficas de Tórax'
                        : form.category === 'music'
                        ? 'Ex.: Acordes Maiores e Menores no Violão'
                        : 'Ex.: Proteção Radiológica na Prática Clínica'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 focus:border-[#6633d9]"
                  />
                </div>

                {form.category === 'school' && (
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Disciplina
                      </label>
                      <select
                        value={form.subject}
                        onChange={(e) => updateForm('subject', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                      >
                        {SUBJECT_OPTIONS.map((sub) => (
                          <option key={sub} value={sub}>
                            {sub}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Nível de ensino
                      </label>
                      <select
                        value={form.educationLevel}
                        onChange={(e) => updateForm('educationLevel', e.target.value)}
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                      >
                        {EDUCATION_LEVEL_OPTIONS.map((lvl) => (
                          <option key={lvl} value={lvl}>
                            {lvl}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Série / ano / módulo
                      </label>
                      <input
                        type="text"
                        value={form.grade}
                        onChange={(e) => updateForm('grade', e.target.value)}
                        placeholder="Ex.: 9º ano, 2º ano EM, Módulo II"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Quantidade de páginas
                      </label>
                      <input
                        type="number"
                        min={1}
                        max={40}
                        value={form.pageCount}
                        onChange={(e) =>
                          updateForm('pageCount', Math.max(1, Number(e.target.value) || 1))
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                      />
                    </div>
                  </div>
                )}

                {form.category === 'general' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Modelo de conteúdo
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {CONTENT_MODELS.map((m) => (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => updateForm('contentModel', m.id as ContentModel)}
                            className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                              form.contentModel === m.id
                                ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                                : 'border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <p className="text-xs font-bold">{m.label}</p>
                            <p className="text-[11px] text-slate-500 truncate">{m.desc}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Público-alvo (opcional)
                        </label>
                        <input
                          type="text"
                          value={form.targetAudience}
                          onChange={(e) => updateForm('targetAudience', e.target.value)}
                          placeholder="Ex.: Alunos de Técnico em Radiologia"
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Quantidade de páginas
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={40}
                          value={form.pageCount}
                          onChange={(e) =>
                            updateForm('pageCount', Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Objetivo da apostila (opcional)
                      </label>
                      <input
                        type="text"
                        value={form.objective}
                        onChange={(e) => updateForm('objective', e.target.value)}
                        placeholder="Ex.: Preparar para estágio supervisionado e provas práticas"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                )}

                {form.category === 'music' && (
                  <div className="space-y-4">
                    <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800">
                      Prompts musicais são montados diretamente por código com precisão técnica de notação, sem depender de IA.
                    </div>
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Formato musical
                        </label>
                        <select
                          value={form.music.format}
                          onChange={(e) =>
                            updateForm('music', {
                              ...form.music,
                              format: e.target.value as 'illustrated' | 'sheet_music',
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="illustrated">Apostila musical ilustrada</option>
                          <option value="sheet_music">Partituras e exercícios de leitura</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Instrumento musical
                        </label>
                        <input
                          type="text"
                          value={form.music.instrument}
                          onChange={(e) =>
                            updateForm('music', { ...form.music, instrument: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Tipo de notação
                        </label>
                        <select
                          value={form.music.notationType}
                          onChange={(e) =>
                            updateForm('music', {
                              ...form.music,
                              notationType: e.target.value as BookletFormState['music']['notationType'],
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="staff">Partitura em pentagrama</option>
                          <option value="tablature">Tablatura</option>
                          <option value="chords">Cifras e diagramas de acordes</option>
                          <option value="rhythmic">Notação rítmica</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Clave
                        </label>
                        <select
                          value={form.music.clef}
                          onChange={(e) =>
                            updateForm('music', {
                              ...form.music,
                              clef: e.target.value as BookletFormState['music']['clef'],
                            })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                        >
                          <option value="Sol">Sol</option>
                          <option value="Fá">Fá</option>
                          <option value="Dó na terceira linha">Dó na terceira linha</option>
                          <option value="Percussão">Percussão</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Compasso
                        </label>
                        <input
                          type="text"
                          value={form.music.timeSignature}
                          onChange={(e) =>
                            updateForm('music', { ...form.music, timeSignature: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                          Quantidade de páginas
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={40}
                          value={form.pageCount}
                          onChange={(e) =>
                            updateForm('pageCount', Math.max(1, Number(e.target.value) || 1))
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                        Notas ou referência musical (opcional)
                      </label>
                      <textarea
                        rows={2}
                        value={form.music.notesReference}
                        onChange={(e) =>
                          updateForm('music', { ...form.music, notesReference: e.target.value })
                        }
                        placeholder="Cole notas com oitavas, acordes, notação ABC ou MusicXML"
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Conteúdo e orientações (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={form.guidelines}
                    onChange={(e) => updateForm('guidelines', e.target.value)}
                    placeholder="Ex.: Destacar fórmulas principais, exemplos resolvidos e cuidados técnicos"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                  />
                </div>

                <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.includeExercises}
                    onChange={(e) => updateForm('includeExercises', e.target.checked)}
                    className="w-4 h-4 rounded accent-[#6633d9]"
                  />
                  <span>Incluir exercícios ou atividades práticas</span>
                </label>
              </div>
            </section>

            {/* Origem do conteúdo */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-bold text-slate-900">1. Origem do conteúdo</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => updateForm('origin', 'scratch')}
                  className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${
                    form.origin === 'scratch'
                      ? 'border-[#6633d9] bg-violet-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">Criar do zero</p>
                  <p className="text-xs text-slate-500">Comece com um tema e planeje as páginas</p>
                </button>
                <button
                  type="button"
                  onClick={() => updateForm('origin', 'material')}
                  className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${
                    form.origin === 'material'
                      ? 'border-[#6633d9] bg-violet-50/50'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <p className="text-sm font-bold text-slate-900">Usar meu material</p>
                  <p className="text-xs text-slate-500">A partir de um texto ou arquivo (PDF, DOCX, TXT, MD)</p>
                </button>
              </div>

              {form.origin === 'scratch' ? (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={handleSuggestTopics}
                      disabled={planningLoading}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] font-semibold text-sm cursor-pointer"
                    >
                      {planningLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <Sparkles className="w-4 h-4" />
                      )}
                      <span>Gerar sugestões de páginas</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenManualPlan}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 font-semibold text-sm cursor-pointer"
                    >
                      <span>Definir manualmente</span>
                    </button>
                  </div>

                  {(manualPlan || form.pageTopicsText.length > 0) && (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            Planeje o conteúdo de cada página
                          </p>
                          <p className="text-xs text-slate-500">
                            Defina tópicos diferentes para evitar conteúdo repetido e personalize cada página abaixo.
                          </p>
                        </div>
                        <span className="text-xs font-semibold text-[#6633d9] shrink-0">
                          {topicLinesCount} página(s)
                        </span>
                      </div>

                      <div className="space-y-3">
                        {form.pageTopicsText.split('\n').map((topicTitle, idx) => (
                          <div
                            key={idx}
                            className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2.5"
                          >
                            <label className="block text-xs font-bold text-slate-800">
                              {idx === 0 && /^capa\b/i.test(topicTitle.trim())
                                ? 'Página 1 — Capa'
                                : `Página ${idx + 1}`}
                            </label>
                            <input
                              type="text"
                              value={topicTitle}
                              onChange={(e) => handleUpdatePageCard(idx, 'title', e.target.value)}
                              placeholder={idx === 0 ? 'Capa' : `Título da página ${idx + 1}`}
                              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                            />
                            <div>
                              <label className="block text-xs font-semibold text-slate-600 mb-1">
                                O que abordar nesta página (opcional)
                              </label>
                              <textarea
                                rows={3}
                                value={form.pageDetails[idx] || ''}
                                onChange={(e) =>
                                  handleUpdatePageCard(idx, 'detail', e.target.value)
                                }
                                placeholder="Descreva cenas, tópicos ou orientações específicas desta página..."
                                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-3 pt-2">
                  <h3 className="text-sm font-bold text-slate-800">Seu conteúdo original</h3>
                  <textarea
                    rows={6}
                    value={form.rawMaterialText}
                    onChange={(e) => updateForm('rawMaterialText', e.target.value)}
                    placeholder="Cole seu texto aqui. Títulos e parágrafos longos serão divididos automaticamente entre as páginas."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                  <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#c4b5fd] bg-violet-50/50 text-[#6633d9] text-sm font-semibold cursor-pointer">
                    <Upload className="w-4 h-4" />
                    <span>Enviar PDF ou documento (PDF, DOCX, TXT ou MD)</span>
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.md"
                      onChange={(e) => handleMaterialUpload(e.target.files?.[0])}
                      className="hidden"
                    />
                  </label>
                </div>
              )}
            </section>

            {/* 2 Dê a sua cara ao material */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-bold text-slate-900">2. Dê a sua cara ao material</h2>

              <div className="grid sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Estilo da ilustração
                  </label>
                  <select
                    value={form.illustrationStyle}
                    onChange={(e) =>
                      updateForm('illustrationStyle', e.target.value as IllustrationStyle)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {ILLUSTRATION_STYLES.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Estilo do título
                  </label>
                  <select
                    value={form.titleStyle}
                    onChange={(e) => updateForm('titleStyle', e.target.value as TitleStyle)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {TITLE_STYLES.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                    Idioma do material
                  </label>
                  <select
                    value={form.materialLanguage}
                    onChange={(e) =>
                      updateForm('materialLanguage', e.target.value as AppLanguage)
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                  >
                    {Object.entries(LANGUAGE_LABELS).map(([k, lbl]) => (
                      <option key={k} value={k}>
                        {lbl}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </section>

            {/* Personalize sua apostila */}
            <section className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
              <h2 className="text-base font-bold text-slate-900">Personalize sua apostila</h2>

              <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.personalizeWithMedia}
                  onChange={(e) => updateForm('personalizeWithMedia', e.target.checked)}
                  className="w-4 h-4 rounded accent-[#6633d9]"
                />
                <span>Criar apostila personalizada com minha foto ou logo</span>
              </label>

              {form.personalizeWithMedia && (
                <div className="space-y-3 pt-1">
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => updateForm('personalizationType', 'photo')}
                      className={`px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                        form.personalizationType === 'photo'
                          ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Minha foto
                    </button>
                    <button
                      type="button"
                      onClick={() => updateForm('personalizationType', 'logo')}
                      className={`px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                        form.personalizationType === 'logo'
                          ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                          : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Minha logomarca
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-dashed border-[#c4b5fd] bg-violet-50/50 hover:bg-violet-50 text-[#6633d9] text-sm font-semibold cursor-pointer">
                      <Upload className="w-4 h-4" />
                      <span>
                        {form.personalizationDataUrl
                          ? 'Trocar foto ou logomarca'
                          : 'Enviar foto ou logomarca (PNG, JPG ou WEBP)'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleMediaUpload(e.target.files?.[0])}
                        className="hidden"
                      />
                    </label>
                    {form.personalizationDataUrl && (
                      <div className="flex items-center gap-2">
                        <img
                          src={form.personalizationDataUrl}
                          alt="Prévia"
                          className="w-11 h-11 rounded-lg object-cover border border-slate-200"
                        />
                        <button
                          type="button"
                          onClick={() => updateForm('personalizationDataUrl', undefined)}
                          className="text-xs text-rose-600 hover:underline cursor-pointer"
                        >
                          Remover
                        </button>
                      </div>
                    )}
                  </div>

                  {mode === 'external' && (
                    <p className="text-xs text-slate-500">
                      No modo Semi-Automático, além de anexar aqui para referência, lembre-se de enviar sua foto ou logomarca junto ao prompt na IA externa (Google Flow, Gemini ou ChatGPT).
                    </p>
                  )}
                </div>
              )}

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleGenerateAllPrompts}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] text-white font-bold text-sm shadow-sm cursor-pointer transition-colors"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>
                    {mode === 'external'
                      ? 'Gerar todos os prompts'
                      : 'Preparar apostila para gerar automático'}
                  </span>
                </button>
              </div>
            </section>
          </div>

          {/* Coluna Direita: Painel Guia */}
          <aside className="lg:col-span-4 bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4 lg:sticky lg:top-24">
            <h3 className="text-base font-bold text-slate-900">Uma apostila, passo a passo</h3>
            <ol className="space-y-3 text-sm text-slate-600">
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#ede9fe] text-[#6633d9] font-bold text-xs flex items-center justify-center shrink-0">
                  1
                </span>
                <span>Escolha o tema, disciplina (ex.: Matemática ou Radiologia) e o estilo visual.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#ede9fe] text-[#6633d9] font-bold text-xs flex items-center justify-center shrink-0">
                  2
                </span>
                <span>Gere sugestões de páginas ou cole seu próprio material para dividir.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#ede9fe] text-[#6633d9] font-bold text-xs flex items-center justify-center shrink-0">
                  3
                </span>
                <span>
                  {mode === 'external'
                    ? 'Copie os prompts gerados e cole no Google Flow, ChatGPT ou Gemini.'
                    : 'Gere as imagens página por página ou em lote diretamente aqui.'}
                </span>
              </li>
              <li className="flex gap-3">
                <span className="w-6 h-6 rounded-lg bg-[#ede9fe] text-[#6633d9] font-bold text-xs flex items-center justify-center shrink-0">
                  4
                </span>
                <span>Monte e baixe o PDF final em formato A4 sem cortes na aba Montar PDF.</span>
              </li>
            </ol>
          </aside>
        </div>
      )}

      {/* Resultados Gerados */}
      {activeTab === 'create' && generatedPages.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#c4b5fd] p-5 sm:p-6 shadow-sm space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                Páginas preparadas ({generatedPages.length})
              </h2>
              <p className="text-xs text-slate-500">
                Salvo automaticamente no seu Histórico.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleDownloadPromptsPdf}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar PDF dos Prompts</span>
              </button>

              {mode === 'integrated' && (
                <>
                  <button
                    type="button"
                    disabled={batchGenerating}
                    onClick={handleGenerateAllImages}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] disabled:opacity-50 text-xs font-semibold text-white cursor-pointer"
                  >
                    {batchGenerating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Wand2 className="w-3.5 h-3.5" />
                    )}
                    <span>
                      {batchGenerating ? 'Gerando páginas...' : 'Gerar todas as páginas'}
                    </span>
                  </button>

                  {generatedPages.some((p) => p.imageDataUrl) && (
                    <button
                      type="button"
                      onClick={handleSendImagesToPdfTab}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-semibold text-white cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Enviar para Montar PDF</span>
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {generatedPages.map((page, idx) => (
              <div
                key={page.pageNumber}
                className="border border-slate-200 rounded-2xl p-4 bg-slate-50/50 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#ede9fe] text-[#5528b8] text-xs font-bold mb-1">
                      Página {page.pageNumber}
                    </span>
                    <h3 className="text-sm font-bold text-slate-900">{page.title}</h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleToggleFavorite(page)}
                      title="Favoritar prompt"
                      className={`p-1.5 rounded-lg border cursor-pointer ${
                        favoritedPrompts[page.prompt]
                          ? 'bg-rose-50 border-rose-200 text-rose-600'
                          : 'bg-white border-slate-200 text-slate-500 hover:text-rose-500'
                      }`}
                    >
                      <Heart className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(page.prompt, idx)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-slate-200 hover:border-[#6633d9] text-xs font-semibold text-slate-700 cursor-pointer"
                    >
                      {copiedIdx === idx ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span className="text-emerald-600">Copiado</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copiar</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <textarea
                  rows={5}
                  value={page.prompt}
                  onChange={(e) => {
                    const val = e.target.value;
                    setGeneratedPages((prev) =>
                      prev.map((p, i) => (i === idx ? { ...p, prompt: val } : p))
                    );
                  }}
                  className="w-full p-3 rounded-xl border border-slate-200 bg-white text-xs text-slate-700 leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#6633d9]/20"
                />

                {mode === 'integrated' && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      disabled={page.status === 'generating'}
                      onClick={() => handleGeneratePageImage(idx)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] disabled:opacity-50 text-white text-xs font-semibold cursor-pointer"
                    >
                      {page.status === 'generating' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <ImageIcon className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {page.imageDataUrl ? 'Regerar imagem' : 'Gerar imagem desta página'}
                      </span>
                    </button>

                    {page.imageDataUrl && (
                      <div className="rounded-xl overflow-hidden border border-slate-200 bg-white">
                        <img
                          src={page.imageDataUrl}
                          alt={page.title}
                          className="w-full aspect-[3/4] object-contain"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
