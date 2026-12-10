import React from 'react';
import { Atom, BookOpen, Calculator, CheckCircle2, FileSpreadsheet, Sparkles } from 'lucide-react';
import type { AppRoute, BookletCategory, GenerationMode } from '../types';

interface ExtraToolsPageProps {
  onNavigate: (route: AppRoute, opts?: { mode?: GenerationMode; category?: BookletCategory }) => void;
}

const TOOLS = [
  {
    icon: Calculator,
    title: 'Gerador de Exercícios e Provas (Matemática)',
    desc: 'Crie listas ilustradas de álgebra, geometria, trigonometria e funções com espaço de resolução.',
    route: 'generator' as AppRoute,
  },
  {
    icon: Atom,
    title: 'Atlas Visual de Radiologia Médica',
    desc: 'Gere apostilas e fichas de incidências radiográficas, proteção radiológica e física das radiações.',
    route: 'apostila' as AppRoute,
  },
  {
    icon: Sparkles,
    title: 'Mapas Mentais Visuais',
    desc: 'Transforme conteúdos longos em resumos visuais esquematizados para revisão rápida.',
    route: 'generator' as AppRoute,
  },
  {
    icon: BookOpen,
    title: 'Gerador de E-books Didáticos',
    desc: 'Estruture apostilas completas com capa personalizada e montagem automática em PDF A4.',
    route: 'apostila' as AppRoute,
  },
  {
    icon: FileSpreadsheet,
    title: 'Fábrica de Atividades Ilustradas',
    desc: 'Atividades temáticas e fichas de estudo prontas para impressão em sala de aula.',
    route: 'generator' as AppRoute,
  },
];

export const ExtraToolsPage: React.FC<ExtraToolsPageProps> = ({ onNavigate }) => {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          SUAS FERRAMENTAS RCS PRIME
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Ferramentas Extras
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Todos os recursos liberados no seu ambiente pessoal para Matemática e Radiologia Médica.
        </p>
      </div>

      <div className="rounded-2xl bg-gradient-to-r from-[#6633d9] to-[#7c3aed] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold">Ideias que ganham forma.</h2>
          <p className="text-sm text-violet-100 mt-1">
            Comece uma nova apostila visual agora mesmo com modelos prontos.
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
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          return (
            <div
              key={tool.title}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-xl bg-[#ede9fe] text-[#6633d9] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Liberado
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-900">{tool.title}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{tool.desc}</p>
              </div>

              <button
                type="button"
                onClick={() => onNavigate(tool.route)}
                className="w-full py-2.5 rounded-xl bg-[#ede9fe] hover:bg-[#ddd6fe] text-[#5528b8] text-xs font-bold cursor-pointer"
              >
                Abrir ferramenta
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
