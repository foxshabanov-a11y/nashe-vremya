import { ReactNode } from 'react';
import { BottomNav } from './BottomNav';
import { PageId } from '@/types';

interface LayoutProps {
  children: ReactNode;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

export const Layout = ({ children, activePage, onNavigate }: LayoutProps) => {
  return (
    <div className="flex flex-col h-full relative">
      <main
        className="flex-1 overflow-y-auto overflow-x-hidden"
        style={{
          paddingBottom: 'calc(var(--nav-height) + var(--safe-bottom) + 16px)',
          paddingTop: 'var(--safe-top)',
        }}
      >
        {children}
      </main>
      <BottomNav activePage={activePage} onNavigate={onNavigate} />
    </div>
  );
};
