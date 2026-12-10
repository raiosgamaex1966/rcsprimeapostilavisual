import { useEffect, useState } from 'react';
import { Layout } from './components/Layout';
import { storage } from './lib/storage';
import { isSupabaseEnabled, supabase } from './lib/supabase';
import { AccountPage } from './pages/AccountPage';
import { ApostilaPage } from './pages/ApostilaPage';
import { CoverGeneratorPage } from './pages/CoverGeneratorPage';
import { ExtraToolsPage } from './pages/ExtraToolsPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { HistoryPage } from './pages/HistoryPage';
import { LoginPage } from './pages/LoginPage';
import { StudySheetsPage } from './pages/StudySheetsPage';
import { TutorialsPage } from './pages/TutorialsPage';
import type {
  AppLanguage,
  AppRoute,
  BookletCategory,
  GenerationMode,
  UserProfile,
} from './types';

export function App() {
  const [loggedIn, setLoggedIn] = useState<boolean>(() =>
    isSupabaseEnabled ? false : storage.isLoggedIn()
  );
  const [user, setUser] = useState<UserProfile>(() => storage.getUser());
  const [language, setLanguage] = useState<AppLanguage>(() => storage.getLanguage());
  const [route, setRoute] = useState<AppRoute>('apostila');
  const [mode, setMode] = useState<GenerationMode>('external');
  const [categoryShortcut, setCategoryShortcut] = useState<BookletCategory | undefined>(
    undefined
  );

  useEffect(() => {
    if (!isSupabaseEnabled || !supabase) return;
    const client = supabase;

    const syncProfile = async (userId: string, email: string) => {
      const { data } = await client
        .from('profiles')
        .select('name, email, role, credits')
        .eq('id', userId)
        .single();

      if (data) {
        const synced: UserProfile = {
          name: data.name || email.split('@')[0],
          email: data.email || email,
          role: data.role || 'Aluno',
          credits: typeof data.credits === 'number' ? data.credits : 200,
        };
        setUser(synced);
        storage.saveUser(synced);
      }
    };

    client.auth.getSession().then(({ data }) => {
      if (data.session?.user) {
        setLoggedIn(true);
        syncProfile(data.session.user.id, data.session.user.email || '');
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setLoggedIn(true);
        syncProfile(session.user.id, session.user.email || '');
      } else {
        setLoggedIn(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const handleLanguageChange = (lang: AppLanguage) => {
    setLanguage(lang);
    storage.setLanguage(lang);
  };

  const handleLogin = (email: string, name?: string) => {
    const updated: UserProfile = {
      ...user,
      email,
      ...(name ? { name } : {}),
    };
    storage.saveUser(updated);
    storage.setLoggedIn(true);
    setUser(updated);
    setLoggedIn(true);
    setRoute('apostila');
    setMode('external');
  };

  const handleLogout = async () => {
    if (isSupabaseEnabled && supabase) {
      await supabase.auth.signOut();
    }
    storage.setLoggedIn(false);
    setLoggedIn(false);
  };

  const handleNavigate = (
    nextRoute: AppRoute,
    opts?: { mode?: GenerationMode; category?: BookletCategory }
  ) => {
    setRoute(nextRoute);
    if (opts?.mode) setMode(opts.mode);
    if (opts?.category) setCategoryShortcut(opts.category);
    else setCategoryShortcut(undefined);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!loggedIn) {
    return (
      <LoginPage
        language={language}
        user={user}
        onLanguageChange={handleLanguageChange}
        onLogin={handleLogin}
      />
    );
  }

  return (
    <Layout
      route={route}
      mode={mode}
      categoryShortcut={categoryShortcut}
      language={language}
      user={user}
      onNavigate={handleNavigate}
      onLanguageChange={handleLanguageChange}
    >
      {route === 'apostila' && (
        <ApostilaPage
          mode={mode}
          initialCategory={categoryShortcut}
          user={user}
          onUserUpdate={setUser}
          onNavigate={handleNavigate}
        />
      )}
      {route === 'generator' && <StudySheetsPage />}
      {route === 'cover-generator' && <CoverGeneratorPage />}
      {route === 'historico' && <HistoryPage />}
      {route === 'favoritos' && <FavoritesPage />}
      {route === 'tutoriais' && <TutorialsPage />}
      {route === 'outros-produtos' && <ExtraToolsPage onNavigate={handleNavigate} />}
      {route === 'conta' && (
        <AccountPage
          user={user}
          language={language}
          onUserUpdate={setUser}
          onLanguageChange={handleLanguageChange}
          onLogout={handleLogout}
        />
      )}
    </Layout>
  );
}

export default App;
