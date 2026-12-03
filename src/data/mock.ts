import { Photo, Note, Message, CalendarEvent, Place, CountdownTarget } from '@/types';
import { addDays, format } from 'date-fns';

const today = new Date(2026, 11, 3);

export const countdownTarget: CountdownTarget = {
  date: new Date(2026, 11, 29).toISOString(),
  label: 'До нашей следующей встречи',
};

export const mockPhotos: Photo[] = [
  { id: '1', url: '/images/river.svg', caption: 'Тот самый вечер у реки', date: format(addDays(today, -45), 'yyyy-MM-dd'), author: 'me' },
  { id: '2', url: '/images/coffee.svg', caption: 'Наш первый кофе вместе', date: format(addDays(today, -120), 'yyyy-MM-dd'), author: 'partner' },
  { id: '3', url: '/images/sunset.svg', caption: 'Закат, который мы не забудем', date: format(addDays(today, -30), 'yyyy-MM-dd'), author: 'me' },
  { id: '4', url: '/images/rain.svg', caption: 'Прогулка под дождём', date: format(addDays(today, -60), 'yyyy-MM-dd'), author: 'partner' },
  { id: '5', url: '/images/anniv.svg', caption: 'Наша годовщина', date: format(addDays(today, -90), 'yyyy-MM-dd'), author: 'me' },
  { id: '6', url: '/images/morning.svg', caption: 'Тихое утро вдвоём', date: format(addDays(today, -15), 'yyyy-MM-dd'), author: 'partner' },
];

export const mockNotes: Note[] = [
  { id: '1', title: 'Список фильмов на вечер', content: 'Посмотреть «Вечное сияние чистого разума», «Холодная гора», что-нибудь Тарковского.', date: format(addDays(today, -2), 'yyyy-MM-dd'), author: 'partner', pinned: true },
  { id: '2', title: 'Места, куда хотим сходить', content: 'Новая кофейня на Покровке, выставка в Гараже, прогулка по Зарядью вечером.', date: format(addDays(today, -5), 'yyyy-MM-dd'), author: 'me' },
  { id: '3', title: 'Рецепт, который понравился', content: 'Паста с трюфельным маслом и пармезаном. Нужно приготовить вместе.', date: format(addDays(today, -10), 'yyyy-MM-dd'), author: 'partner' },
  { id: '4', title: 'Песни нашего плейлиста', content: 'Добавить новые треки — что-то спокойное, под что можно молчать вместе.', date: format(addDays(today, -14), 'yyyy-MM-dd'), author: 'me' },
];

export const mockMessages: Message[] = [
  { id: '1', content: 'Сегодня думал о тебе весь день. Как ты?', date: format(addDays(today, -1), 'yyyy-MM-dd') + 'T10:24:00', author: 'me', read: true },
  { id: '2', content: 'И я о тебе. Считала минуты до выходных.', date: format(addDays(today, -1), 'yyyy-MM-dd') + 'T10:28:00', author: 'partner', read: true },
  { id: '3', content: 'Помнишь, как мы гуляли под первым снегом в прошлом году?', date: format(addDays(today, -2), 'yyyy-MM-dd') + 'T22:15:00', author: 'me', read: true },
  { id: '4', content: 'Помню каждую секунду. Хочу повторить.', date: format(addDays(today, -2), 'yyyy-MM-dd') + 'T22:18:00', author: 'partner', read: true },
];

export const mockEvents: CalendarEvent[] = [
  { id: '1', title: 'Наша встреча', date: new Date(2026, 11, 29).toISOString(), description: 'Та самая, которой мы ждём', type: 'meeting' },
  { id: '2', title: 'Годовщина первой встречи', date: format(addDays(today, 45), 'yyyy-MM-dd'), description: 'Ровно год назад всё началось', type: 'anniversary', recurring: true },
  { id: '3', title: 'Первое «я тебя люблю»', date: format(addDays(today, -200), 'yyyy-MM-dd'), type: 'memory', recurring: true },
  { id: '4', title: 'Поездка в Питер', date: format(addDays(today, 60), 'yyyy-MM-dd'), description: 'Белые ночи, мосты, бесконечные разговоры', type: 'custom' },
];

export const mockPlaces: Place[] = [
  { id: '1', name: 'Набережная у нашего дома', address: 'Москва, Пречистенская наб.', memory: 'Здесь мы гуляли до рассвета и говорили обо всём на свете.', date: format(addDays(today, -45), 'yyyy-MM-dd'), imageUrl: '/images/embankment.svg' },
  { id: '2', name: 'Кофейня на углу', address: 'Москва, ул. Покровка, 12', memory: 'Наше место для долгих воскресных завтраков.', date: format(addDays(today, -120), 'yyyy-MM-dd'), imageUrl: '/images/cafe.svg' },
  { id: '3', name: 'Парк в осеннем тумане', address: 'Москва, Нескучный сад', memory: 'Тот день, когда шёл мелкий дождь, а нам было тепло.', date: format(addDays(today, -80), 'yyyy-MM-dd'), imageUrl: '/images/park.svg' },
];
