import { useEffect, useState } from 'react';

export const useTelegram = () => {
  const [isTelegram, setIsTelegram] = useState(false);

  useEffect(() => {
    if ((window as any).Telegram?.WebApp) {
      const tg = (window as any).Telegram.WebApp;
      tg.ready();
      tg.expand();
      setIsTelegram(true);
    }
  }, []);

  return { isTelegram };
};
