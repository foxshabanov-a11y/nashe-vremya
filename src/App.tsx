import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Layout } from '@/components/Layout';
import { PageTransition } from '@/components/PageTransition';
import { WelcomeAnimation } from '@/components/WelcomeAnimation';
import { Home } from '@/pages/Home';
import { Photos } from '@/pages/Photos';
import { Notes } from '@/pages/Notes';
import { Messages } from '@/pages/Messages';
import { Calendar } from '@/pages/Calendar';
import { Places } from '@/pages/Places';
import { PageId } from '@/types';
import { AuthGate } from '@/components/AuthGate';
import { getThemeById } from '@/lib/themes';
import { getUserTheme } from '@/lib/auth';

export const App = () => {
  const [activePage, setActivePage] = useState<PageId>('home');
  const [themeId, setThemeId] = useState<string>(getUserTheme());
  const theme = getThemeById(themeId);

  // Применяем тему при загрузке
  useEffect(() => {
    document.body.style.background = theme.colors.bgMain;
    document.body.style.color = theme.colors.textPrimary;
  }, [theme]);

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <Home theme={theme} onThemeChange={setThemeId} />;
      case 'photos': return <Photos theme={theme} />;
      case 'notes': return <Notes theme={theme} />;
      case 'messages': return <Messages theme={theme} />;
      case 'calendar': return <Calendar theme={theme} />;
      case 'places': return <Places theme={theme} />;
    }
  };

  return (
    <AuthGate>
      <WelcomeAnimation />
      <Layout activePage={activePage} onNavigate={setActivePage} theme={theme}>
        <AnimatePresence mode="wait">
          <PageTransition pageKey={activePage}>
            {renderPage()}
          </PageTransition>
        </AnimatePresence>
      </Layout>
    </AuthGate>
  );
};
