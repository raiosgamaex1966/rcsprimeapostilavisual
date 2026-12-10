import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Heart,
  HelpCircle,
  Image as ImageIcon,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { LANGUAGE_LABELS } from '../lib/i18n';
import {
  buildStudySheetPrompt,
  EDUCATION_LEVEL_OPTIONS,
  ILLUSTRATION_STYLES,
  SUBJECT_OPTIONS,
  TITLE_STYLES,
} from '../lib/promptEngine';
import { storage } from '../lib/storage';
import { renderLocalVisualPage } from '../lib/visualRenderer';
import type {
  AppLanguage,
  GenerationMode,
  IllustrationStyle,
  StudySheetType,
  TitleStyle,
} from '../types';

export const StudySheetsPage: React.FC = () => {
  const [createMode, setCreateMode] = useState<GenerationMode>('external');
  const [isSchool, setIsSchool] = useState(true);
  const [theme, setTheme] = useState('');
  const [subject, setSubject] = useState('Matemática');
  const [educationLevel, setEducationLevel] = useState('Médio');
  const [grade, setGrade] = useState('');
  const [sheetType, setSheetType] = useState<StudySheetType>('ficha_estudo');
  const [targetAudience, setTargetAudience] = useState('');
  const [objective, setObjective] = useState('');
  const [guidelines, setGuidelines] = useState('');
  const [illustrationStyle, setIllustrationStyle] =
    useState<IllustrationStyle>('hand_drawn');
  const [titleStyle, setTitleStyle] = useState<TitleStyle>('auto');
  const [materialLanguage, setMaterialLanguage] = useState<AppLanguage>('pt-BR');
  const [bnccCode, setBnccCode] = useState('');
  const [personalizePhoto, setPersonalizePhoto] = useState(false);

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [imgLoading, setImgLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const handleGenerate = async () => {
    const prompt = buildStudySheetPrompt({
      isSchool,
      theme,
      subject,
      educationLevel,
      grade,
      sheetType,
      targetAudience,
      objective,
      guidelines,
      illustrationStyle,
      titleStyle,
      materialLanguage,
      bnccCode,
      personalizePhoto,
    });
    setGeneratedPrompt(prompt);
    setFavorited(false);

    let imageUrl = '';
    if (createMode === 'integrated') {
      setImgLoading(true);
      const ai = storage.getAiSettings();
      if (ai.provider !== 'local' && (ai.geminiApiKey || ai.openaiApiKey)) {
        try {
          const apiKey = ai.provider === 'gemini' ? ai.geminiApiKey : ai.openaiApiKey;
          const resp = await fetch('/api/ai/generate-image', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ provider: ai.provider, apiKey, prompt }),
          });
          if (resp.ok) {
            const data = await resp.json();
            if (data.imageDataUrl) imageUrl = data.imageDataUrl;
          }
        } catch {
          // fallback local
        }
      }
      if (!imageUrl) {
        imageUrl = renderLocalVisualPage({
          bookletTitle: 'Ficha de Estudo RCS Prime',
          pageTitle: theme.trim() || `${subject} — Ficha Visual`,
          summary: guidelines || `Resumo visual estruturado (${sheetType.replace('_', ' ')}).`,
          pageNumber: 1,
          totalPages: 1,
          subject: isSchool ? subject : 'Ficha de Estudo',
          style: illustrationStyle,
        });
      }
      setGeneratedImage(imageUrl);
      setImgLoading(false);
    } else {
      setGeneratedImage('');
    }

    storage.saveHistoryItem({
      id: `ficha-${Date.now()}`,
      kind: 'ficha',
      mode: createMode,
      title: theme.trim() || `${subject} — Ficha de estudo`,
      subtitle: `${sheetType.replace('_', ' ')} • ${isSchool ? subject : 'Geral'}`,
      createdAt: new Date().toISOString(),
      pages: [
        {
          pageNumber: 1,
          title: theme.trim() || 'Ficha de estudo',
          summary: guidelines,
          prompt,
          imageDataUrl: imageUrl || undefined,
          status: 'done',
        },
      ],
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          CONHECIMENTO EM IMAGENS
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Fichas de estudo
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Crie fichas escolares ou resumos visuais sobre qualquer assunto.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
        {/* Modo */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            Como você quer criar? <HelpCircle className="w-4 h-4 text-slate-400" />
          </p>
          <div className="grid sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setCreateMode('integrated')}
              className={`p-4 rounded-2xl border-2 text-left cursor-pointer ${
                createMode === 'integrated'
                  ? 'border-[#6633d9] bg-violet-50/50'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <Wand2 className="w-4 h-4 text-[#6633d9]" />
                <span>100% Automático</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Crie as imagens aqui, com seu saldo ou renderizador local.
              </p>
            </button>
            <button
              type="button"
              onClick={() => setCreateMode('external')}
              className={`p-4 rounded-2xl border-2 text-left cursor-pointer ${
                createMode === 'external'
                  ? 'border-[#6633d9] bg-violet-50/50'
                  : 'border-slate-200'
              }`}
            >
              <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                <Copy className="w-4 h-4 text-[#6633d9]" />
                <span>Semi-Automático</span>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                Use sua própria IA externa. Sem cobrança aqui.
              </p>
            </button>
          </div>
        </div>

        {/* Tipo de material */}
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-slate-900">Tipo de material</p>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => setIsSchool(false)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                !isSchool
                  ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              Qualquer assunto
            </button>
            <button
              type="button"
              onClick={() => setIsSchool(true)}
              className={`px-4 py-2 rounded-xl border text-sm font-semibold cursor-pointer ${
                isSchool
                  ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                  : 'border-slate-200 text-slate-600'
              }`}
            >
              Material escolar
            </button>
          </div>
        </div>

        {/* Campos */}
        <div className="grid sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tema do material
            </label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="Ex.: Teorema de Pitágoras ou Posicionamento Radiográfico de Crânio"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          {isSchool ? (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Disciplina
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Nível de ensino
                </label>
                <select
                  value={educationLevel}
                  onChange={(e) => setEducationLevel(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {EDUCATION_LEVEL_OPTIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Série / ano
                </label>
                <input
                  type="text"
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  placeholder="Ex.: 9º ano / Técnico"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Público-alvo
                </label>
                <input
                  type="text"
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  placeholder="Ex.: Estudantes e concurseiros"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                  Objetivo do material
                </label>
                <input
                  type="text"
                  value={objective}
                  onChange={(e) => setObjective(e.target.value)}
                  placeholder="Ex.: Revisão rápida antes da prova"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tipo de ficha
            </label>
            <select
              value={sheetType}
              onChange={(e) => setSheetType(e.target.value as StudySheetType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="ficha_estudo">Ficha de estudo</option>
              <option value="resumo_visual">Resumo visual</option>
              <option value="infografico">Infográfico</option>
              <option value="ficha_revisao">Ficha de revisão</option>
              <option value="atividade_ilustrada">Atividade ilustrada</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Conteúdo e orientações (opcional)
            </label>
            <textarea
              rows={3}
              value={guidelines}
              onChange={(e) => setGuidelines(e.target.value)}
              placeholder="Detalhe fórmulas, pontos principais ou exemplos que devem aparecer na ficha"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        </div>

        {/* 2 Dê a sua cara ao material */}
        <div className="pt-4 border-t border-slate-100 space-y-4">
          <h2 className="text-base font-bold text-slate-900">2. Dê a sua cara ao material</h2>
          <div className="grid sm:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estilo da ilustração
              </label>
              <select
                value={illustrationStyle}
                onChange={(e) => setIllustrationStyle(e.target.value as IllustrationStyle)}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Estilo do título
              </label>
              <select
                value={titleStyle}
                onChange={(e) => setTitleStyle(e.target.value as TitleStyle)}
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
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Idioma do material
              </label>
              <select
                value={materialLanguage}
                onChange={(e) => setMaterialLanguage(e.target.value as AppLanguage)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {Object.entries(LANGUAGE_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Código BNCC (opcional)
              </label>
              <input
                type="text"
                value={bnccCode}
                onChange={(e) => setBnccCode(e.target.value)}
                placeholder="Ex.: EF03CI01"
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer">
            <input
              type="checkbox"
              checked={personalizePhoto}
              onChange={(e) => setPersonalizePhoto(e.target.checked)}
              className="w-4 h-4 rounded accent-[#6633d9]"
            />
            <span>Personalizar com minha foto (somente em outra IA)</span>
          </label>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={imgLoading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] text-white font-bold text-sm cursor-pointer"
        >
          {imgLoading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>
            {createMode === 'integrated' ? 'Gerar ficha visual' : 'Gerar prompt'}
          </span>
        </button>
      </div>

      {generatedPrompt && (
        <div className="bg-white rounded-2xl border border-[#c4b5fd] p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Resultado gerado</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = storage.toggleFavorite({
                    id: `fav-ficha-${Date.now()}`,
                    title: theme.trim() || 'Ficha de estudo',
                    categoryLabel: isSchool ? subject : 'Ficha de estudo',
                    prompt: generatedPrompt,
                    createdAt: new Date().toISOString(),
                  });
                  setFavorited(added);
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  favorited
                    ? 'bg-rose-50 border-rose-200 text-rose-600'
                    : 'bg-white border-slate-200 text-slate-700'
                }`}
              >
                <Heart className="w-3.5 h-3.5" />
                <span>{favorited ? 'Favoritado' : 'Favoritar'}</span>
              </button>
              <button
                type="button"
                onClick={async () => {
                  await navigator.clipboard.writeText(generatedPrompt);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#6633d9] text-white text-xs font-semibold cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copiado!' : 'Copiar prompt'}</span>
              </button>
            </div>
          </div>

          <textarea
            rows={6}
            value={generatedPrompt}
            onChange={(e) => setGeneratedPrompt(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700 leading-relaxed"
          />

          {generatedImage && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[#6633d9]" />
                  Imagem gerada
                </span>
                <a
                  href={generatedImage}
                  download={`ficha-${Date.now()}.png`}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Baixar PNG</span>
                </a>
              </div>
              <img
                src={generatedImage}
                alt="Ficha de estudo"
                className="max-w-md w-full rounded-2xl border border-slate-200 mx-auto"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
