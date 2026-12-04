import { db } from './firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

export interface TelegramUser {
  id: number;
  first_name: string;
  username?: string;
  photo_url?: string;
}

// Получаем данные пользователя из Telegram
export function getTelegramUser(): TelegramUser | null {
  const tg = (window as any).Telegram?.WebApp;
  if (!tg?.initDataUnsafe?.user) return null;
  return tg.initDataUnsafe.user;
}

// Получаем аватарку пользователя
export function getUserAvatar(size: 'small' | 'medium' | 'large' = 'medium'): string | null {
  const user = getTelegramUser();
  if (!user?.photo_url) return null;
  
  // Telegram даёт URL вида https://t.me/i/userpic/... 
  // Можно менять размер через параметры
  return user.photo_url;
}

// Получаем инициалы для fallback (если нет аватарки)
export function getUserInitials(): string {
  const user = getTelegramUser();
  if (!user?.first_name) return '?';
  return user.first_name.charAt(0).toUpperCase();
}

// Получаем короткое имя
export function getUserName(): string {
  const user = getTelegramUser();
  return user?.first_name || 'Я';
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
  // Получаем тему пользователя из localStorage (быстрый доступ)
export function getUserTheme(): string {
  return localStorage.getItem('user_theme') || 'dark-rose';
}

// Сохраняем тему в localStorage
export function setUserTheme(themeId: string): void {
  localStorage.setItem('user_theme', themeId);
}
}

// Проверяем, открыто ли приложение внутри Telegram
export function isInsideTelegram(): boolean {
  return !!(window as any).Telegram?.WebApp;
}
