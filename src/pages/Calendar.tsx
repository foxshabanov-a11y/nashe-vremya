import { motion } from 'framer-motion';
import { mockEvents } from '@/data/mock';
import { Calendar as CalendarIcon, Heart, Star, Sparkles, MapPin } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

const typeConfig: any = {
  anniversary: { icon: Heart, color: 'var(--accent-rose)', label: 'Годовщина' },
  meeting: { icon: Sparkles, color: 'var(--accent-gold)', label: 'Встреча' },
  memory: { icon: Star, color: 'var(--accent-rose-soft)', label: 'Воспоминание' },
  custom: { icon: MapPin, color: 'var(--accent-burgundy-soft)', label: 'Событие' },
};

export const Calendar = () => {
  const sorted = [...mockEvents].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <CalendarIcon size={16} className="text-[var(--accent-rose)]" />
          <span className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent-rose)]">Календарь</span>
        </div>
        <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Важные даты</h1>
      </div>

      <div className="px-4 space-y-3">
        {sorted.map((event, i) => {
          const config = typeConfig[event.type];
          const Icon = config.icon;
          return (
            <motion.div key={event.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="rounded-[var(--radius-lg)] p-5 flex gap-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
              <div className="flex-shrink-0 w-14 h-14 rounded-[var(--radius-md)] flex flex-col items-center justify-center" style={{ background: `${config.color}22`, border: `1px solid ${config.color}33` }}>
                <span className="text-[10px] uppercase tracking-wider text-[var(--text-muted)]">{format(parseISO(event.date), 'MMM', { locale: ru })}</span>
                <span className="serif text-xl font-light" style={{ color: config.color }}>{format(parseISO(event.date), 'd')}</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2 mb-1">
                  <h3 className="serif text-lg font-light text-[var(--text-primary)] leading-tight">{event.title}</h3>
                  <Icon size={16} color={config.color} />
                </div>
                {event.description && <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-2">{event.description}</p>}
                <span className="text-[11px] font-medium px-2 py-0.5 rounded-full" style={{ background: `${config.color}15`, color: config.color }}>{config.label}</span>
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
};
