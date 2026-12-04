import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getTelegramUser } from '@/lib/auth';

// ID твоей партнёрши
const PARTNER_ID = 11426708527;

// Набор эмодзи для анимации
const EMOJIS = ['❤️', '🌹', '🌸', '💕', '🌺', '💖', '🌷', '✨', '💗', '🌻', '🦋', '💘', '🌼', '💝', '🌿'];

export const WelcomeAnimation = () => {
  const [show, setShow] = useState(false);
  const [particles, setParticles] = useState<any[]>([]);

  useEffect(() => {
    const user = getTelegramUser();
    
    // Проверяем, что вошла именно она
    if (!user || user.id !== PARTNER_ID) return;

    // Проверяем, показывали ли уже в этой сессии (чтобы не спамить)
    const alreadyShown = sessionStorage.getItem('welcome_shown');
    if (alreadyShown) return;
    sessionStorage.setItem('welcome_shown', 'true');

    setShow(true);

    // Генерируем 30 летящих частиц
    const newParticles = Array.from({ length: 30 }).map((_, i) => ({
      id: i,
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      left: Math.random() * 100, // случайная позиция по горизонтали
      delay: Math.random() * 1.5, // случайная задержка
      duration: 2 + Math.random() * 2, // случайная скорость
      size: 20 + Math.random() * 25, // случайный размер
      rotate: -45 + Math.random() * 90, // случайный наклон
    }));
    setParticles(newParticles);

    // Убираем анимацию через 4 секунды
    const timer = setTimeout(() => setShow(false), 4000);
    return () => clearTimeout(timer);
  }, []);

  if (!show) return null;

  return (
    <div style={{
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      zIndex: 9999,
      pointerEvents: 'none', // чтобы можно было кликать сквозь анимацию
      overflow: 'hidden',
    }}>
      {particles.map(p => (
        <motion.div
          key={p.id}
          initial={{ y: '110vh', x: `${p.left}vw`, opacity: 0, rotate: 0 }}
          animate={{
            y: '-10vh',
            opacity: [0, 1, 1, 0],
            rotate: p.rotate,
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: 'easeOut',
          }}
          style={{
            position: 'absolute',
            fontSize: `${p.size}px`,
            willChange: 'transform',
          }}
        >
          {p.emoji}
        </motion.div>
      ))}
    </div>
  );
};
