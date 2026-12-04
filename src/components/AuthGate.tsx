import { useEffect, useState } from 'react';
import { getTelegramUser, checkUserAccess, isInsideTelegram } from '@/lib/auth';

interface AuthGateProps {
  children: React.ReactNode;
}

export const AuthGate = ({ children }: AuthGateProps) => {
  const [status, setStatus] = useState<'checking' | 'allowed' | 'denied'>('checking');

  useEffect(() => {
    const check = async () => {
      // 1. Проверяем, открыто ли внутри Telegram
      if (!isInsideTelegram()) {
        setStatus('denied');
        return;
      }

      // 2. Получаем данные пользователя из Telegram
      const user = getTelegramUser();
      if (!user) {
        setStatus('denied');
        return;
      }

      // 3. Проверяем в базе
      const allowed = await checkUserAccess(user.id);
      setStatus(allowed ? 'allowed' : 'denied');
    };

    check();
  }, []);

  if (status === 'checking') {
    return (
      <div className="flex items-center justify-center h-screen" style={{ background: 'var(--bg-main)' }}>
        <div className="text-center">
          <div className="w-12 h-12 border-2 border-[var(--accent-rose)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)]">Проверка...</p>
        </div>
      </div>
    );
  }

  if (status === 'denied') {
    return (
      <div className="flex items-center justify-center h-screen px-6" style={{ background: 'var(--bg-main)' }}>
        <div className="text-center max-w-sm">
          <div className="text-6xl mb-6">🔒</div>
          <h1 className="serif text-2xl font-light mb-3 text-[var(--text-primary)]">Доступ запрещён</h1>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-6">
            Это приложение только для своих. Откройте его через нашего Telegram-бота.
          </p>
          <a
            href="https://t.me/nashe_vremya_app_bot"
            className="inline-block px-6 py-3 rounded-full text-sm font-medium text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}
          >
            Открыть в Telegram
          </a>
        </div>
      </div>
    );
  }

  return <>{children}</>;
};
