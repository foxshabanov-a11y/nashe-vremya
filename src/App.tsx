import { useState } from 'react';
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

export const App = () => {
  const [activePage, setActivePage] = useState<PageId>('home');

  const renderPage = () => {
    switch (activePage) {
      case 'home': return <Home />;
      case 'photos': return <Photos />;
      case 'notes': return <Notes />;
      case 'messages': return <Messages />;
      case 'calendar': return <Calendar />;
      case 'places': return <Places />;
    }
  };

  return (
    <AuthGate>
      {/* Анимация приветствия (только для неё) */}
      <WelcomeAnimation />
      
      <Layout activePage={activePage} onNavigate={setActivePage}>
        <AnimatePresence mode="wait">
          <PageTransition pageKey={activePage}>
            {renderPage()}
          </PageTransition>
        </AnimatePresence>
      </Layout>
    </AuthGate>
  );
};
