import { motion } from 'framer-motion';
import { Heart, Image, FileText, Mail, Calendar, MapPin } from 'lucide-react';
import { PageId } from '@/types';
import { Theme } from '@/lib/themes';

interface LayoutProps {
  children: React.ReactNode;
  activePage: PageId;
  onNavigate: (page: PageId) => void;
  theme: Theme;
}

const navItems: { id: PageId; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Время', icon: <Heart size={20} /> },
  { id: 'photos', label: 'Фото', icon: <Image size={20} /> },
  { id: 'notes', label: 'Заметки', icon: <FileText size={20} /> },
  { id: 'messages', label: 'Письма', icon: <Mail size={20} /> },
  { id: 'calendar', label: 'Даты', icon: <Calendar size={20} /> },
  { id: 'places', label: 'Места', icon: <MapPin size={20} /> },
];

export const Layout = ({ children, activePage, onNavigate, theme }: LayoutProps) => {
  return (
    <div style={{ minHeight: '100vh', background: theme.colors.bgMain, paddingBottom: '70px' }}>
      {children}

      <div
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          background: `${theme.colors.bgMain}f0`,
          backdropFilter: 'blur(20px)',
          borderTop: `1px solid ${theme.colors.borderSoft}`,
          display: 'flex',
          justifyContent: 'space-around',
          padding: '8px 4px 12px 4px',
          zIndex: 100,
        }}
      >
        {navItems.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                background: 'none',
                border: 'none',
                padding: '6px 4px',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '4px',
                color: isActive ? theme.colors.textSecondary : theme.colors.textMuted,
                transition: 'all 0.2s ease',
              }}
            >
              <motion.div
                animate={{
                  scale: isActive ? 1.15 : 1,
                  y: isActive ? -2 : 0,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {item.icon}
              </motion.div>
              <span
                style={{
                  fontSize: '10px',
                  fontWeight: isActive ? 600 : 400,
                  letterSpacing: '0.3px',
                }}
              >
                {item.label}
              </span>
              {isActive && (
                <motion.div
                  layoutId="activeIndicator"
                  style={{
                    width: '4px',
                    height: '4px',
                    borderRadius: '2px',
                    background: theme.colors.textSecondary,
                    marginTop: '2px',
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
