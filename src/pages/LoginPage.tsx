import React, { useState } from 'react';
import { HelpCircle, Loader2, MessageCircle } from 'lucide-react';
import { Logo } from '../components/Logo';
import { LANGUAGE_LABELS } from '../lib/i18n';
import { isSupabaseEnabled, supabase } from '../lib/supabase';
import type { AppLanguage, UserProfile } from '../types';

interface LoginPageProps {
  language: AppLanguage;
  user: UserProfile;
  onLanguageChange: (lang: AppLanguage) => void;
  onLogin: (email: string, name?: string) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({
  language,
  user,
  onLanguageChange,
  onLogin,
}) => {
  const [email, setEmail] = useState(user.email || 'robsoncordeiro1966@gmail.com');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');
  const [feedback, setFeedback] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback('');
    setErrorMsg('');

    if (!email.trim()) {
      setErrorMsg('Preencha o e-mail para continuar.');
      return;
    }

    if (isSupabaseEnabled && supabase) {
      setLoading(true);
      try {
        if (mode === 'forgot') {
          const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: window.location.origin,
          });
          if (error) throw error;
          setFeedback('Link de recuperação enviado para ' + email.trim() + '.');
          return;
        }

        if (!password.trim()) {
          setErrorMsg('Preencha a senha para continuar.');
          return;
        }

        if (mode === 'register') {
          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password: password.trim(),
            options: {
              data: {
                name: name.trim() || email.split('@')[0],
                role: 'Aluno',
              },
            },
          });
          if (error) throw error;
          if (!data.session) {
            setFeedback('Conta criada! Verifique seu e-mail para confirmar o cadastro ou faça login.');
            setMode('login');
            return;
          }
          onLogin(email.trim(), name.trim() || undefined);
          return;
        }

        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password: password.trim(),
        });
        if (error) throw error;
        onLogin(email.trim());
      } catch (err) {
        setErrorMsg(
          err instanceof Error ? err.message : 'Não foi possível autenticar. Verifique seus dados.'
        );
      } finally {
        setLoading(false);
      }
      return;
    }

    // Fallback local se o Supabase não estiver configurado
    if (mode === 'forgot') {
      setFeedback('Instruções de recuperação enviadas para ' + email + '.');
      return;
    }
    if (!password.trim()) {
      setErrorMsg('Preencha a senha para continuar.');
      return;
    }
    onLogin(email.trim(), mode === 'register' ? name.trim() || 'Professor(a)' : undefined);
  };

  return (
    <div className="min-h-screen bg-[#f3f0fc] flex items-center justify-center p-4 relative">
      <div className="w-full max-w-[440px] bg-white rounded-3xl shadow-xl border border-slate-100 p-7 sm:p-9">
        <div className="flex justify-center mb-6">
          <Logo centered />
        </div>

        <div className="flex items-center justify-between gap-2 mb-6 pb-4 border-b border-slate-100">
          <span className="text-xs font-medium text-slate-600 flex items-center gap-1.5">
            Idioma do aplicativo
            <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
          </span>
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as AppLanguage)}
            className="text-xs border border-slate-200 rounded-xl px-2.5 py-1.5 bg-white text-slate-700 font-medium focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 cursor-pointer"
          >
            {Object.entries(LANGUAGE_LABELS).map(([code, label]) => (
              <option key={code} value={code}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <h1 className="text-2xl font-extrabold text-slate-900 mb-1">
          {mode === 'login'
            ? 'Bem-vindo de volta'
            : mode === 'register'
            ? 'Criar conta RCS Prime'
            : 'Recuperar acesso'}
        </h1>
        <p className="text-sm text-slate-500 mb-6">
          Seu próximo material começa com uma boa ideia.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nome completo
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Seu nome"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 focus:border-[#6633d9]"
              />
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
              E-mail <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seu@email.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 focus:border-[#6633d9]"
            />
          </div>

          {mode !== 'forgot' && (
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5 flex items-center gap-1">
                Senha <HelpCircle className="w-3.5 h-3.5 text-slate-400" />
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#6633d9]/30 focus:border-[#6633d9]"
              />
            </div>
          )}

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {errorMsg}
            </div>
          )}

          {feedback && (
            <div className="p-3 rounded-xl bg-violet-50 border border-violet-200 text-xs text-[#5528b8]">
              {feedback}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-[#6633d9] hover:bg-[#5528b8] disabled:opacity-60 text-white font-semibold text-sm transition-colors shadow-sm cursor-pointer flex items-center justify-center gap-2"
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>
              {mode === 'login'
                ? 'Entrar'
                : mode === 'register'
                ? 'Criar conta e entrar'
                : 'Enviar recuperação'}
            </span>
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-sm">
          {mode === 'login' ? (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setFeedback('');
                  setErrorMsg('');
                }}
                className="font-medium text-[#6633d9] hover:underline cursor-pointer"
              >
                Criar conta
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setFeedback('');
                  setErrorMsg('');
                }}
                className="text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Esqueci a senha
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setFeedback('');
                setErrorMsg('');
              }}
              className="font-medium text-[#6633d9] hover:underline cursor-pointer"
            >
              Voltar para o login
            </button>
          )}
        </div>
      </div>

      <div className="fixed bottom-6 right-6 w-12 h-12 rounded-full bg-[#22c55e] text-white shadow-lg flex items-center justify-center">
        <MessageCircle className="w-6 h-6" />
      </div>
    </div>
  );
};
