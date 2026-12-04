import { db } from './firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export interface TelegramUser {
  id: number;
  first_name: string;
  username?: string;
}

// Получаем данные пользователя из Telegram
export function getTelegramUser(): TelegramUser | null {
  const tg = (window as any).Telegram?.WebApp;
  if (!tg?.initDataUnsafe?.user) return null;
  return tg.initDataUnsafe.user;
}

// Проверяем, есть ли пользователь в базе
export async function checkUserAccess(telegramId: number): Promise<boolean> {
  try {
    const q = query(
      collection(db, 'users'),
      where('telegramId', '==', String(telegramId))
    );
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  } catch (error) {
    console.error('Error checking user:', error);
    return false;
  }
}

// Проверяем, открыто ли приложение внутри Telegram
export function isInsideTelegram(): boolean {
  return !!(window as any).Telegram?.WebApp;
}
