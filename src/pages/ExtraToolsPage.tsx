import React, { useState } from 'react';
import {
  BookOpen,
  BrainCircuit,
  Check,
  CheckCircle2,
  ClipboardList,
  Copy,
  FileSpreadsheet,
  Layers,
  Sparkles,
  X,
} from 'lucide-react';
import { EDUCATION_LEVEL_OPTIONS, SUBJECT_OPTIONS } from '../lib/promptEngine';
import type { AppRoute, BookletCategory, GenerationMode } from '../types';

interface ExtraToolsPageProps {
  onNavigate: (route: AppRoute, opts?: { mode?: GenerationMode; category?: BookletCategory }) => void;
}

type ActiveToolModal = 'exercises' | 'neuromap' | 'templates' | null;

const QUICK_TEMPLATES = [
  { area: 'Biologia • ENEM', topic: 'Citologia, Organelas e Respiração Celular' },
  { area: 'Matemática • Médio', topic: 'Funções Quadráticas, Gráfico e Bhaskara' },
  { area: 'História • ENEM', topic: 'Era Vargas, Industrialização e Trabalhismo' },
  { area: 'Química • ENEM', topic: 'Ligações Químicas, Polaridade e Forças Intermoleculares' },
  { area: 'Física • Vestibular', topic: 'Leis de Newton, Trabalho e Energia Mecânica' },
  { area: 'Língua Portuguesa', topic: 'Figuras de Linguagem e Interpretação Textual' },
  { area: 'Geografia • ENEM', topic: 'Geopolítica, Globalização e Blocos Econômicos' },
  { area: 'Radiologia Médica', topic: 'Posicionamento Radiográfico e Proteção Radiológica' },
];

export const ExtraToolsPage: React.FC<ExtraToolsPageProps> = ({ onNavigate }) => {
  const [modal, setModal] = useState<ActiveToolModal>(null);
  const [copied, setCopied] = useState(false);

  // Estado do Gerador de Exercícios e Provas (Universal)
  const [exSubject, setExSubject] = useState('Biologia');
  const [exLevel, setExLevel] = useState('ENEM/Vestibular/Concurso');
  const [exTopic, setExTopic] = useState('');
  const [exQty, setExQty] = useState(10);
  const [exFormat, setExFormat] = useState('Múltipla escolha (estilo ENEM) com gabarito comentado');
  const [exOutput, setExOutput] = useState('');

  // Estado do Neuromapa 3.0
  const [mapSubject, setMapSubject] = useState('História');
  const [mapTopic, setMapTopic] = useState('');
  const [mapNodes, setMapNodes] = useState('');
  const [mapOutput, setMapOutput] = useState('');

  const buildExercisePrompt = () => {
    const prompt = [
      `Crie uma lista/prova visual organizada em formato vertical A4 (3:4) para impressão, sem cortes nas bordas.`,
      `Disciplina: ${exSubject} | Nível: ${exLevel}.`,
      `Tema central: "${exTopic.trim() || `Revisão Geral de ${exSubject}`}".`,
      `Quantidade: ${exQty} questões no formato "${exFormat}".`,
      `Estrutura visual: cabeçalho escolar/acadêmico com campo para Nome do Aluno e Data, questões numeradas com tipografia nítida, diagramas ou figuras ilustrativas quando ajudar a questão, e espaço organizado para resolução.`,
      `Ao final (ou em bloco separado), inclua o Gabarito Comentado resumido.`,
      `Idioma obrigatório: Português do Brasil.`,
    ].join('\n');
    setExOutput(prompt);
    setCopied(false);
  };

  const buildNeuromapPrompt = () => {
    const branches = mapNodes
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const prompt = [
      `Crie um Mapa Mental Visual (Neuromapa) completo em folha única A4 horizontal ou vertical, alta definição e zero texto cortado.`,
      `Disciplina / Área: ${mapSubject}.`,
      `Tema Central (no centro do mapa): "${mapTopic.trim() || `Conceitos-Chave de ${mapSubject}`}".`,
      branches.length > 0
        ? `Ramificações principais obrigatórias: ${branches.join(' | ')}.`
        : `Organize em 4 a 6 ramificações coloridas conectadas por setas curvas com palavras-chave curtas, ícones didáticos e caixas de memória rápida.`,
      `Visual editorial moderno, fundo claro limpo, cores distintas por ramo para facilitar a memorização ativa.`,
      `Idioma obrigatório: Português do Brasil.`,
    ].join('\n');
    setMapOutput(prompt);
    setCopied(false);
  };

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          CONHEÇA OUTRAS FERRAMENTAS
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Ferramentas Extras
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Recursos liberados para todas as matérias escolares, ENEM, vestibulares, concursos e cursos técnicos.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-[#6633d9] to-[#7c3aed] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Ideias que ganham forma.</h2>
          <p className="text-sm text-violet-100 mt-1">
            Crie apostilas, provas, mapas mentais e fichas visuais sobre qualquer disciplina.
          </p>
        </div>
        <button
          type="button"
          onClick={() => onNavigate('apostila', { mode: 'external' })}
          className="px-5 py-2.5 rounded-xl bg-white text-[#6633d9] font-bold text-sm hover:bg-violet-50 cursor-pointer self-start sm:self-auto"
        >
          Criar uma apostila
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {/* 1. Gerador de Exercícios e Provas */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                <ClipboardList className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Gerador de Exercícios e Provas</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Pratique, revise e avalie com listas de exercícios e simulados personalizados para qualquer matéria ou ENEM.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setExOutput('');
              setModal('exercises');
            }}
            className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
          >
            Abrir ferramenta
          </button>
        </div>

        {/* 2. Neuromapa 3.0 */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                <BrainCircuit className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Neuromapa 3.0</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Transforme conteúdos de Biologia, História, Química, Matemática ou Concursos em mapas mentais visuais.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setMapOutput('');
              setModal('neuromap');
            }}
            className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
          >
            Abrir ferramenta
          </button>
        </div>

        {/* 3. Biblioteca de Mapas e Temas Prontos */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                <Layers className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Biblioteca de Modelos Prontos</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Ideias e estruturas prontas por disciplina (ENEM, Vestibulares, Ensino Médio, Fundamental e Técnico).
            </p>
          </div>
          <button
            type="button"
            onClick={() => setModal('templates')}
            className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
          >
            Explorar modelos
          </button>
        </div>

        {/* 4. Gerador de E-books */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                <BookOpen className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Gerador de E-books</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Organize seu conhecimento em apostilas e e-books completos sobre qualquer assunto com montagem em PDF A4.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('apostila', { mode: 'external', category: 'general' })}
            className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
          >
            Abrir ferramenta
          </button>
        </div>

        {/* 5. Fábrica de Atividades Kids / Escolares */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4">
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900">Fábrica de Atividades Kids</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Atividades lúdicas, fichas ilustradas e materiais para Educação Infantil e Ensino Fundamental.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('generator')}
            className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
          >
            Abrir ferramenta
          </button>
        </div>
      </div>

      {/* Modal: Gerador de Exercícios e Provas */}
      {modal === 'exercises' && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Gerador de Exercícios e Provas
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Disciplina
                </label>
                <select
                  value={exSubject}
                  onChange={(e) => setExSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Nível / Objetivo
                </label>
                <select
                  value={exLevel}
                  onChange={(e) => setExLevel(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {EDUCATION_LEVEL_OPTIONS.map((l) => (
                    <option key={l} value={l}>
                      {l}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tema da lista ou prova
                </label>
                <input
                  type="text"
                  value={exTopic}
                  onChange={(e) => setExTopic(e.target.value)}
                  placeholder="Ex.: Genética Mendeliana, Equações do 2º Grau, Segunda Guerra..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantidade de questões
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={exQty}
                  onChange={(e) => setExQty(Number(e.target.value) || 5)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Formato
                </label>
                <select
                  value={exFormat}
                  onChange={(e) => setExFormat(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option value="Múltipla escolha (estilo ENEM) com gabarito comentado">
                    Múltipla escolha (ENEM) + Gabarito
                  </option>
                  <option value="Questões discursivas com espaço para resposta">
                    Discursivas com espaço de resposta
                  </option>
                  <option value="Misto (objetivas + discursivas)">
                    Misto (objetivas + discursivas)
                  </option>
                </select>
              </div>
            </div>

            <button
              type="button"
              onClick={buildExercisePrompt}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6633d9] text-white text-sm font-bold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Gerar prompt da prova / lista</span>
            </button>

            {exOutput && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Prompt pronto:</span>
                  <button
                    type="button"
                    onClick={() => copyText(exOutput)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#ede9fe] text-[#5528b8] text-xs font-bold cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={exOutput}
                  readOnly
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Neuromapa 3.0 */}
      {modal === 'neuromap' && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Neuromapa 3.0 — Mapas Mentais Visuais
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Disciplina / Área
                </label>
                <select
                  value={mapSubject}
                  onChange={(e) => setMapSubject(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  {SUBJECT_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tema central do Mapa Mental
                </label>
                <input
                  type="text"
                  value={mapTopic}
                  onChange={(e) => setMapTopic(e.target.value)}
                  placeholder="Ex.: Sistema Imunológico, Revolução Industrial, Eletroquímica..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Tópicos / Ramificações (opcional, um por linha)
                </label>
                <textarea
                  rows={4}
                  value={mapNodes}
                  onChange={(e) => setMapNodes(e.target.value)}
                  placeholder={'Definição\nPrincipais Tipos\nFórmulas / Regras\nExemplos ENEM'}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={buildNeuromapPrompt}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6633d9] text-white text-sm font-bold cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Gerar prompt do Mapa Mental</span>
            </button>

            {mapOutput && (
              <div className="space-y-2 pt-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-700">Prompt pronto:</span>
                  <button
                    type="button"
                    onClick={() => copyText(mapOutput)}
                    className="inline-flex items-center gap-1 px-3 py-1 rounded-lg bg-[#ede9fe] text-[#5528b8] text-xs font-bold cursor-pointer"
                  >
                    {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copiado!' : 'Copiar'}</span>
                  </button>
                </div>
                <textarea
                  rows={5}
                  value={mapOutput}
                  readOnly
                  className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs"
                />
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal: Modelos Prontos */}
      {modal === 'templates' && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-lg font-bold text-slate-900">
                Biblioteca de Modelos por Disciplina
              </h3>
              <button
                type="button"
                onClick={() => setModal(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              {QUICK_TEMPLATES.map((tpl) => (
                <div
                  key={tpl.topic}
                  className="p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-2"
                >
                  <span className="text-[11px] font-bold text-[#6633d9] uppercase">
                    {tpl.area}
                  </span>
                  <p className="text-sm font-bold text-slate-900">{tpl.topic}</p>
                  <button
                    type="button"
                    onClick={() => {
                      setModal(null);
                      onNavigate('apostila', { mode: 'external', category: 'school' });
                    }}
                    className="text-xs font-semibold text-[#6633d9] hover:underline cursor-pointer"
                  >
                    Criar apostila com este foco →
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
