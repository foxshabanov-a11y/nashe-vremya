import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Plus, X, Heart, Cake, Calendar, Trash2 } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description?: string;
  type: 'anniversary' | 'birthday' | 'plan' | 'other';
}

export const Calendar = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CalendarEvent['type']>('anniversary');
  const [eventDate, setEventDate] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'events'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const eventsData: CalendarEvent[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          date: data.date,
          description: data.description || '',
          type: data.type || 'other',
        };
      });
      setEvents(eventsData);
    });
    return () => unsubscribe();
  }, []);

  const handleAddEvent = async () => {
    if (!title.trim() || !eventDate) return;
    try {
      await addDoc(collection(db, 'events'), {
        title: title.trim(),
        date: eventDate,
        description: description.trim(),
        type,
        createdAt: new Date(),
      });
      setTitle('');
      setDescription('');
      setEventDate('');
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка сохранения');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Удалить событие?')) return;
    try {
      await deleteDoc(doc(db, 'events', eventId));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getEventTypeIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'anniversary': return <Heart size={16} />;
      case 'birthday': return <Cake size={16} />;
      case 'plan': return <Calendar size={16} />;
      default: return <Calendar size={16} />;
    }
  };

  const getEventTypeColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'anniversary': return '#c9a0a0';
      case 'birthday': return '#f59e0b';
      case 'plan': return '#3b82f6';
      default: return '#888';
    }
  };

  const getEventTypeName = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'anniversary': return 'Годовщина';
      case 'birthday': return 'День рождения';
      case 'plan': return 'План';
      default: return 'Другое';
    }
  };

  // Форма добавления — просто блок на странице, не модалка
  if (showForm) {
    return (
      <div className="min-h-screen" style={{ background: 'var(--bg-main)' }}>
        <div className="px-6 pt-10 pb-4 flex items-center justify-between">
          <button
            onClick={() => setShowForm(false)}
            className="flex items-center gap-2 text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            ← Назад
          </button>
          <h1 className="serif text-xl font-light text-[var(--text-primary)]">Новое событие</h1>
          <div className="w-16" />
        </div>

        <div className="px-4 space-y-3">
          <div>
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Дата</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              className="w-full px-3 py-3 rounded-lg text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Название</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Годовщина"
              className="w-full px-3 py-3 rounded-lg text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] mb-1 block">Описание (необязательно)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Дополнительная информация"
              className="w-full px-3 py-3 rounded-lg text-sm"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
            />
          </div>

          <div>
            <label className="text-xs text-[var(--text-secondary)] mb-2 block">Тип</label>
            <div className="grid grid-cols-4 gap-2">
              {([
                { type: 'anniversary' as const, icon: <Heart size={16} />, name: 'Годовщина' },
                { type: 'birthday' as const, icon: <Cake size={16} />, name: 'ДР' },
                { type: 'plan' as const, icon: <Calendar size={16} />, name: 'План' },
                { type: 'other' as const, icon: <Calendar size={16} />, name: 'Другое' },
              ]).map(item => (
                <button
                  key={item.type}
                  onClick={() => setType(item.type)}
                  className="flex flex-col items-center gap-1 py-3 rounded-lg transition-all"
                  style={{
                    background: type === item.type ? 'var(--accent-burgundy)' : 'var(--bg-card)',
                    border: type === item.type ? 'none' : '1px solid var(--border-subtle)',
                    color: type === item.type ? 'white' : 'var(--text-primary)',
                  }}
                >
                  {item.icon}
                  <span className="text-[10px]">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleAddEvent}
            disabled={!title.trim() || !eventDate}
            className="w-full py-3 rounded-lg text-sm font-medium text-white disabled:opacity-50 mt-4"
            style={{ background: 'var(--accent-burgundy)' }}
          >
            Сохранить
          </button>
        </div>
      </div>
    );
  }

  // Основной экран — список событий
  return (
    <div className="min-h-screen pb-20" style={{ background: 'var(--bg-main)' }}>
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Календарь
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Наши важные даты</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-11 h-11 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}
        >
          <Plus size={20} color="white" />
        </button>
      </div>

      <div className="px-4">
        {events.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-5xl mb-3">📅</div>
            <p className="text-[var(--text-muted)] text-sm">Пока нет событий</p>
            <p className="text-xs text-[var(--text-muted)] mt-1">Нажми + чтобы добавить</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="rounded-xl p-3 flex items-center gap-3"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
              >
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{ background: `${getEventTypeColor(event.type)}20`, color: getEventTypeColor(event.type) }}
                >
                  {getEventTypeIcon(event.type)}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-[var(--text-primary)] truncate">{event.title}</h3>
                  <p className="text-xs" style={{ color: getEventTypeColor(event.type) }}>
                    {formatDate(event.date)}
                  </p>
                </div>
                <button
                  onClick={() => handleDeleteEvent(event.id)}
                  className="p-2 rounded-full flex-shrink-0"
                  style={{ background: 'rgba(239, 68, 68, 0.1)' }}
                >
                  <Trash2 size={14} color="#ef4444" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
