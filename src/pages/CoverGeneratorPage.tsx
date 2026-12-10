import React, { useState } from 'react';
import {
  Check,
  Copy,
  Download,
  Heart,
  Loader2,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { LANGUAGE_LABELS } from '../lib/i18n';
import {
  buildCoverPrompt,
  ILLUSTRATION_STYLES,
  TITLE_STYLES,
} from '../lib/promptEngine';
import { storage } from '../lib/storage';
import { renderLocalVisualPage } from '../lib/visualRenderer';
import type {
  AppLanguage,
  CoverType,
  GenerationMode,
  IllustrationStyle,
  TitleStyle,
} from '../types';

export const CoverGeneratorPage: React.FC = () => {
  const [createMode, setCreateMode] = useState<GenerationMode>('external');
  const [coverType, setCoverType] = useState<CoverType>('cover');
  const [isSchool, setIsSchool] = useState(false);
  const [title, setTitle] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [objective, setObjective] = useState('');
  const [guidelines, setGuidelines] = useState('');
  const [illustrationStyle, setIllustrationStyle] =
    useState<IllustrationStyle>('editorial_premium');
  const [titleStyle, setTitleStyle] = useState<TitleStyle>('editorial_bold');
  const [materialLanguage, setMaterialLanguage] = useState<AppLanguage>('pt-BR');

  const [generatedPrompt, setGeneratedPrompt] = useState('');
  const [generatedImage, setGeneratedImage] = useState('');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [favorited, setFavorited] = useState(false);

  const handleGenerate = async () => {
    const prompt = buildCoverPrompt({
      coverType,
      isSchool,
      title,
      targetAudience,
      objective,
      guidelines,
      illustrationStyle,
      titleStyle,
      materialLanguage,
    });
    setGeneratedPrompt(prompt);
    setFavorited(false);

    let imageUrl = '';
    if (createMode === 'integrated') {
      setLoading(true);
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
          bookletTitle: coverType === 'cover' ? 'Capa Oficial' : 'Criativo Educacional',
          pageTitle: title.trim() || 'RCS Prime Apostila Visual',
          summary: guidelines || objective || 'Material didático ilustrado de alto impacto.',
          pageNumber: 1,
          totalPages: 1,
          subject: coverType === 'cover' ? 'CAPA' : 'CRIATIVO',
          style: illustrationStyle,
        });
      }
      setGeneratedImage(imageUrl);
      setLoading(false);
    } else {
      setGeneratedImage('');
    }

    storage.saveHistoryItem({
      id: `capa-${Date.now()}`,
      kind: 'capa',
      mode: createMode,
      title: title.trim() || (coverType === 'cover' ? 'Capa de apostila' : 'Criativo'),
      subtitle: coverType === 'cover' ? 'Capa' : 'Criativo / anúncio',
      createdAt: new Date().toISOString(),
      pages: [
        {
          pageNumber: 1,
          title: title.trim() || 'Capa',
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
          SUA IDEIA EM DESTAQUE
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Capas / Criativos
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Crie capas profissionais de apostilas ou criativos de divulgação.
        </p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-6">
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
              Gera a arte aqui mesmo na plataforma.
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
              Gera o prompt perfeito para colar em outra IA gratuitamente.
            </p>
          </button>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              O que você quer criar?
            </label>
            <select
              value={coverType}
              onChange={(e) => setCoverType(e.target.value as CoverType)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option value="cover">Capa</option>
              <option value="creative">Criativo / anúncio</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Tipo de material
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setIsSchool(false)}
                className={`flex-1 py-2.5 px-3 rounded-xl border text-sm font-semibold cursor-pointer ${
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
                className={`flex-1 py-2.5 px-3 rounded-xl border text-sm font-semibold cursor-pointer ${
                  isSchool
                    ? 'border-[#6633d9] bg-violet-50 text-[#5528b8]'
                    : 'border-slate-200 text-slate-600'
                }`}
              >
                Material escolar
              </button>
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Título / chamada principal
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex.: Guia Definitivo de Posicionamento em Radiologia"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Público-alvo (opcional)
            </label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="Ex.: Alunos do Técnico e Ensino Médio"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Objetivo do material (opcional)
            </label>
            <input
              type="text"
              value={objective}
              onChange={(e) => setObjective(e.target.value)}
              placeholder="Ex.: Capa de apostila impressa ou post de divulgação"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Conteúdo e orientações (opcional)
            </label>
            <textarea
              rows={3}
              value={guidelines}
              onChange={(e) => setGuidelines(e.target.value)}
              placeholder="Cores desejadas, ícones, elementos visuais ou subtítulo"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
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
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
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
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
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
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] text-white font-bold text-sm cursor-pointer"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          <span>{createMode === 'integrated' ? 'Gerar arte' : 'Gerar prompt'}</span>
        </button>
      </div>

      {generatedPrompt && (
        <div className="bg-white rounded-2xl border border-[#c4b5fd] p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base font-bold text-slate-900">Prompt / Arte gerada</h2>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const added = storage.toggleFavorite({
                    id: `fav-capa-${Date.now()}`,
                    title: title.trim() || 'Capa / Criativo',
                    categoryLabel: coverType === 'cover' ? 'Capa' : 'Criativo',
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
            rows={5}
            value={generatedPrompt}
            onChange={(e) => setGeneratedPrompt(e.target.value)}
            className="w-full p-3.5 rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-700"
          />

          {generatedImage && (
            <div className="space-y-3">
              <a
                href={generatedImage}
                download={`capa-${Date.now()}.png`}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 text-white text-xs font-semibold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Baixar PNG</span>
              </a>
              <img
                src={generatedImage}
                alt="Capa gerada"
                className="max-w-md w-full rounded-2xl border border-slate-200 mx-auto"
              />
            </div>
          )}
        </div>
      )}
    </div>
  );
};
