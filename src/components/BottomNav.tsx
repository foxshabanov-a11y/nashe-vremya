import { motion } from 'framer-motion';
import { Heart, Image, FileText, Mail, Calendar, MapPin } from 'lucide-react';
import { PageId } from '@/types';
import clsx from 'clsx';

interface BottomNavProps {
  activePage: PageId;
  onNavigate: (page: PageId) => void;
}

const navItems: { id: PageId; label: string; Icon: typeof Heart }[] = [
  { id: 'home', label: 'Время', Icon: Heart },
  { id: 'photos', label: 'Фото', Icon: Image },
  { id: 'notes', label: 'Заметки', Icon: FileText },
  { id: 'messages', label: 'Письма', Icon: Mail },
  { id: 'calendar', label: 'Даты', Icon: Calendar },
  { id: 'places', label: 'Места', Icon: MapPin },
];

export const BottomNav = ({ activePage, onNavigate }: BottomNavProps) => {
  return (
    <nav
      className="fixed bottom-0 left-0 right-0 z-50 border-t"
      style={{
        borderColor: 'var(--border-subtle)',
        background: 'linear-gradient(180deg, rgba(10,10,11,0.85) 0%, rgba(10,10,11,0.98) 100%)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        paddingBottom: 'var(--safe-bottom)',
      }}
    >
      <div className="grid grid-cols-6" style={{ height: 'var(--nav-height)' }}>
        {navItems.map(({ id, label, Icon }) => {
          const isActive = activePage === id;
          return (
            <button
              key={id}
              onClick={() => onNavigate(id)}
              className="flex flex-col items-center justify-center gap-1 relative"
              style={{ color: isActive ? 'var(--accent-rose)' : 'var(--text-muted)' }}
            >
              {isActive && (
                <motion.div
                  layoutId="navIndicator"
                  className="absolute top-0 w-8"
                  style={{ height: 2, background: 'var(--accent-rose)', borderRadius: 2 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <Icon size={22} strokeWidth={isActive ? 2.2 : 1.8} />
              <span className="text-[10px] font-medium">{label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
