import React from 'react';
import { ExternalLink, PlayCircle } from 'lucide-react';

const VIDEOS = [
  {
    id: '0t6bsX77Dsc',
    title: 'Aula 01 — Funcionamento Geral e Modo Semiautomático',
  },
  {
    id: 'TrYiaj05HN8',
    title: 'Aula 02 — Planejamento de Páginas e Estilos Visuais',
  },
  {
    id: '5ioWCKCn3rQ',
    title: 'Aula 03 — Geração das Imagens e Montagem da Apostila',
  },
  {
    id: 'vx1cJaZX6ro',
    title: 'Aula 04 — Dicas Avançadas e Organização do PDF Final',
  },
];

const GUIDES = [
  {
    step: '1',
    title: 'Crie sua primeira ficha de estudo',
    desc: 'Acesse Fichas de estudo, informe o tema (ex.: Equações ou Anatomia Radiológica) e gere o prompt visual.',
  },
  {
    step: '2',
    title: 'Planeje uma apostila completa',
    desc: 'Use Gerar sugestões de páginas ou cole seu material para dividir automaticamente em tópicos.',
  },
  {
    step: '3',
    title: 'Personalize sua capa',
    desc: 'Em Capas / Criativos, escolha o estilo Editorial EXTRA BOLD ou Ilustrado para destacar seu material.',
  },
  {
    step: '4',
    title: 'Organize e baixe seu PDF',
    desc: 'Na aba Montar PDF, envie as imagens, ordene as páginas e baixe em A4 sem cortes.',
  },
];

export const TutorialsPage: React.FC = () => {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          CENTRAL DE APRENDIZADO
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Tutoriais
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Videoaulas de referência e guias rápidos para dominar o RCS Prime Apostila Visual.
        </p>
      </div>

      {/* Videoaulas */}
      <div className="grid md:grid-cols-2 gap-5">
        {VIDEOS.map((v) => (
          <div
            key={v.id}
            className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-2xs"
          >
            <div className="aspect-video bg-slate-900">
              <iframe
                className="w-full h-full"
                src={`https://www.youtube.com/embed/${v.id}`}
                title={v.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
            <div className="p-4 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <PlayCircle className="w-4 h-4 text-[#6633d9] shrink-0" />
                <p className="text-sm font-bold text-slate-900 truncate">{v.title}</p>
              </div>
              <a
                href={`https://www.youtube.com/watch?v=${v.id}`}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-[#6633d9] hover:underline shrink-0"
              >
                YouTube
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Guias Rápidos */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">Guias rápidos</h2>
        <div className="grid sm:grid-cols-2 gap-4">
          {GUIDES.map((g) => (
            <div
              key={g.step}
              className="p-4 rounded-2xl bg-violet-50/50 border border-violet-100 flex gap-3"
            >
              <span className="w-7 h-7 rounded-xl bg-[#6633d9] text-white font-bold text-xs flex items-center justify-center shrink-0">
                {g.step}
              </span>
              <div>
                <p className="text-sm font-bold text-slate-900">{g.title}</p>
                <p className="text-xs text-slate-600 mt-1">{g.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Onde gerar as imagens */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
        <h2 className="text-base font-bold text-slate-900">
          Onde gerar as imagens no modo Semi-Automático?
        </h2>
        <div className="flex flex-wrap gap-3">
          {[
            { label: 'Google Flow (opção gratuita)', url: 'https://labs.google/fx/tools/flow' },
            { label: 'Abrir ChatGPT', url: 'https://chatgpt.com/' },
            { label: 'Abrir Gemini', url: 'https://gemini.google.com/' },
          ].map((ext) => (
            <a
              key={ext.label}
              href={ext.url}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-sm font-semibold"
            >
              <span>{ext.label}</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
};
