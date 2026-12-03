import { motion } from 'framer-motion';
import { useCountdown } from '@/hooks/useCountdown';
import { countdownTarget } from '@/data/mock';
import { Heart, Sparkles } from 'lucide-react';

const CountdownUnit = ({ value, label, delay }: { value: number; label: string; delay: number }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    className="flex flex-col items-center"
  >
    <div
      className="relative w-full flex items-center justify-center overflow-hidden"
      style={{
        aspectRatio: '1 / 1',
        background: 'linear-gradient(145deg, rgba(139, 38, 53, 0.15) 0%, rgba(28, 28, 32, 0.8) 100%)',
        border: '1px solid rgba(201, 160, 160, 0.15)',
        borderRadius: 'var(--radius-lg)',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4)',
      }}
    >
      <span
        className="serif text-4xl font-light relative z-10"
        style={{
          background: 'linear-gradient(180deg, #f5f0eb 0%, #c9a0a0 100%)',
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}
      >
        {String(value).padStart(2, '0')}
      </span>
    </div>
    <span className="mt-3 text-[11px] uppercase tracking-[0.15em] text-[var(--text-secondary)] font-medium">
      {label}
    </span>
  </motion.div>
);

export const Home = () => {
  const countdown = useCountdown(countdownTarget.date);
  const targetDate = new Date(countdownTarget.date);

  const months = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
  const formatted = `${targetDate.getDate()} ${months[targetDate.getMonth()]}`;

  return (
    <div className="min-h-full relative overflow-hidden">
      <div
        className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] pointer-events-none"
        style={{
          background: 'radial-gradient(circle, rgba(139, 38, 53, 0.25) 0%, transparent 60%)',
          filter: 'blur(40px)',
        }}
      />

      <div className="relative px-6 pt-10 pb-6">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-2"
        >
          <div className="flex items-center justify-center gap-2 mb-3">
            <Heart size={14} fill="var(--accent-rose)" color="var(--accent-rose)" className="opacity-70" />
            <span className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent-rose)]">Наше время</span>
            <Heart size={14} fill="var(--accent-rose)" color="var(--accent-rose)" className="opacity-70" />
          </div>
          <h1
            className="serif text-3xl font-light leading-tight"
            style={{
              background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
          >
            До нашей встречи
          </h1>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">{formatted}</p>
        </motion.div>

        <div className="mt-10 grid grid-cols-4 gap-3">
          <CountdownUnit value={countdown.days} label="дней" delay={0.1} />
          <CountdownUnit value={countdown.hours} label="часов" delay={0.2} />
          <CountdownUnit value={countdown.minutes} label="минут" delay={0.3} />
          <CountdownUnit value={countdown.seconds} label="секунд" delay={0.4} />
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8, duration: 1 }}
          className="mt-12 text-center"
        >
          <Sparkles size={16} className="mx-auto mb-3 text-[var(--accent-rose)] opacity-60" />
          <p className="serif text-lg italic leading-relaxed px-4" style={{ color: 'var(--accent-rose-soft)' }}>
            «Каждая секунда ожидания —<br />это маленькая встреча с тобой»
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1, duration: 0.6 }}
          className="mt-12 grid grid-cols-2 gap-3"
        >
          <div
            className="rounded-[var(--radius-lg)] p-5"
            style={{
              background: 'linear-gradient(145deg, rgba(201, 160, 160, 0.08) 0%, rgba(28, 28, 32, 0.6) 100%)',
              border: '1px solid rgba(201, 160, 160, 0.1)',
            }}
          >
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-2">Всего часов</div>
            <div className="serif text-2xl text-[var(--text-primary)]">
              {Math.floor(countdown.total / (1000 * 60 * 60)).toLocaleString('ru-RU')}
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">до встречи</div>
          </div>
          <div
            className="rounded-[var(--radius-lg)] p-5"
            style={{
              background: 'linear-gradient(145deg, rgba(139, 38, 53, 0.12) 0%, rgba(28, 28, 32, 0.6) 100%)',
              border: '1px solid rgba(139, 38, 53, 0.2)',
            }}
          >
            <div className="text-[10px] uppercase tracking-[0.2em] text-[var(--text-muted)] mb-2">Наш прогресс</div>
            <div className="serif text-2xl text-[var(--accent-rose)]">
              {Math.max(0, Math.round((1 - countdown.total / (1000 * 60 * 60 * 24 * 30)) * 100))}%
            </div>
            <div className="text-xs text-[var(--text-secondary)] mt-1">времени прошло</div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};
