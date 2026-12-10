import React, { useState } from 'react';
import { Check, CheckCircle2, Cpu, LogOut, Save } from 'lucide-react';
import { LANGUAGE_LABELS } from '../lib/i18n';
import { storage } from '../lib/storage';
import type { AiSettings, AppLanguage, UserProfile } from '../types';

interface AccountPageProps {
  user: UserProfile;
  language: AppLanguage;
  onUserUpdate: (u: UserProfile) => void;
  onLanguageChange: (l: AppLanguage) => void;
  onLogout: () => void;
}

export const AccountPage: React.FC<AccountPageProps> = ({
  user,
  language,
  onUserUpdate,
  onLanguageChange,
  onLogout,
}) => {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [aiSettings, setAiSettings] = useState<AiSettings>(() => storage.getAiSettings());
  const [savedMsg, setSavedMsg] = useState('');

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = { ...user, name: name.trim() || user.name, role: role.trim() };
    storage.saveUser(updated);
    onUserUpdate(updated);
    setSavedMsg('Dados pessoais atualizados com sucesso!');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  const handleSaveAi = () => {
    storage.saveAiSettings(aiSettings);
    setSavedMsg('Configurações do Motor de IA salvas!');
    setTimeout(() => setSavedMsg(''), 2500);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold tracking-wider uppercase text-[#6633d9]">
          CONFIGURAÇÕES E ACESSO
        </p>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
          Minha conta
        </h1>
      </div>

      {savedMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{savedMsg}</span>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Dados pessoais */}
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4"
        >
          <h2 className="text-base font-bold text-slate-900">Dados pessoais</h2>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Nome
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              E-mail
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">
              Especialidade / Atuação
            </label>
            <input
              type="text"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] text-white text-sm font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Salvar alterações</span>
            </button>
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-sm font-semibold cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span>Sair</span>
            </button>
          </div>
        </form>

        {/* Acessos, Idioma e Créditos */}
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
            <h2 className="text-base font-bold text-slate-900">Meus acessos</h2>
            <div className="flex items-center justify-between p-3.5 rounded-xl bg-violet-50/70 border border-violet-100">
              <span className="text-sm font-bold text-slate-900">
                RCS Prime Apostila Visual
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Liberado
              </span>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">
                Idioma do aplicativo
              </label>
              <select
                value={language}
                onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {Object.entries(LANGUAGE_LABELS).map(([k, lbl]) => (
                  <option key={k} value={k}>
                    {lbl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-2">
            <h2 className="text-base font-bold text-slate-900">Saldo para gerar imagens</h2>
            <p className="text-3xl font-extrabold text-[#6633d9]">
              {user.credits} créditos
            </p>
            <p className="text-xs text-slate-500">
              No modo local, o renderizador A4 funciona sem custo. Com chave Gemini ou OpenAI configurada abaixo, você gera imagens reais por IA diretamente no modo 100% Automático.
            </p>
          </div>
        </div>
      </div>

      {/* Configuração do Motor de IA */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center gap-2">
          <Cpu className="w-5 h-5 text-[#6633d9]" />
          <h2 className="text-base font-bold text-slate-900">
            Motor de IA (Modo 100% Automático e Planejamento)
          </h2>
        </div>

        <div className="grid sm:grid-cols-3 gap-3">
          {[
            {
              id: 'local' as const,
              title: 'Motor Local Integrado (Grátis)',
              desc: 'Planejamento pedagógico inteligente + Renderizador A4 instantâneo sem API.',
            },
            {
              id: 'gemini' as const,
              title: 'Google Gemini API',
              desc: 'Gera sugestões e imagens reais com Gemini usando sua própria chave.',
            },
            {
              id: 'openai' as const,
              title: 'OpenAI API',
              desc: 'Gera sugestões (GPT) e imagens (DALL-E 3) usando sua chave OpenAI.',
            },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setAiSettings({ ...aiSettings, provider: opt.id })}
              className={`p-3.5 rounded-2xl border-2 text-left cursor-pointer ${
                aiSettings.provider === opt.id
                  ? 'border-[#6633d9] bg-violet-50/50'
                  : 'border-slate-200'
              }`}
            >
              <p className="text-sm font-bold text-slate-900">{opt.title}</p>
              <p className="text-xs text-slate-500 mt-1">{opt.desc}</p>
            </button>
          ))}
        </div>

        {aiSettings.provider === 'gemini' && (
          <div className="grid sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Chave da API Google Gemini
              </label>
              <input
                type="password"
                value={aiSettings.geminiApiKey}
                onChange={(e) =>
                  setAiSettings({ ...aiSettings, geminiApiKey: e.target.value })
                }
                placeholder="AIza..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Modelo Gemini (texto)
              </label>
              <input
                type="text"
                value={aiSettings.geminiModel}
                onChange={(e) =>
                  setAiSettings({ ...aiSettings, geminiModel: e.target.value })
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>
          </div>
        )}

        {aiSettings.provider === 'openai' && (
          <div className="pt-2">
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              Chave da API OpenAI
            </label>
            <input
              type="password"
              value={aiSettings.openaiApiKey}
              onChange={(e) =>
                setAiSettings({ ...aiSettings, openaiApiKey: e.target.value })
              }
              placeholder="sk-..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
          </div>
        )}

        <div>
          <button
            type="button"
            onClick={handleSaveAi}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] text-white text-sm font-semibold cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Salvar configurações de IA</span>
          </button>
        </div>
      </div>
    </div>
  );
};
