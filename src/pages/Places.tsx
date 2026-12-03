import { motion } from 'framer-motion';
import { mockPlaces } from '@/data/mock';
import { MapPin, Navigation } from 'lucide-react';
import { format, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export const Places = () => {
  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <MapPin size={16} className="text-[var(--accent-rose)]" />
          <span className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent-rose)]">Места</span>
        </div>
        <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Наши места</h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">{mockPlaces.length} мест, где мы были счастливы</p>
      </div>

      <div className="px-4 space-y-4">
        {mockPlaces.map((place, i) => (
          <motion.div key={place.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} className="rounded-[var(--radius-xl)] overflow-hidden" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-card)' }}>
            {place.imageUrl && (
              <div className="relative h-48 overflow-hidden">
                <img src={place.imageUrl} alt={place.name} className="w-full h-full object-cover" />
                <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 30%, rgba(10, 10, 11, 0.95) 100%)' }} />
                <div className="absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.1)' }}>
                  <Navigation size={14} color="var(--accent-rose)" />
                </div>
              </div>
            )}
            <div className="p-5 -mt-8 relative">
              <h3 className="serif text-2xl font-light mb-2 leading-tight" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{place.name}</h3>
              <div className="flex items-center gap-1.5 mb-3">
                <MapPin size={12} className="text-[var(--text-muted)]" />
                <span className="text-xs text-[var(--text-secondary)]">{place.address}</span>
              </div>
              <p className="serif text-base italic leading-relaxed mb-4" style={{ color: 'var(--accent-rose-soft)' }}>«{place.memory}»</p>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)]">{format(parseISO(place.date), 'd MMMM yyyy', { locale: ru })}</span>
                <button className="text-[11px] font-medium px-3 py-1.5 rounded-full" style={{ background: 'rgba(139, 38, 53, 0.15)', color: 'var(--accent-rose)', border: '1px solid rgba(139, 38, 53, 0.25)' }}>Вспомнить</button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};
