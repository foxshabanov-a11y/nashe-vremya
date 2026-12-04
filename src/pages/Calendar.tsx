import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Plus, X, Heart, Cake, Calendar, Trash2 } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: string; // YYYY-MM-DD
  description?: string;
  type: 'anniversary' | 'birthday' | 'plan' | 'other';
  createdAt: Date;
}

export const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CalendarEvent['type']>('anniversary');

  // Загружаем события из базы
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
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      });
      setEvents(eventsData);
    });

    return () => unsubscribe();
  }, []);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = new Date(year, month, 1).getDay();
  const adjustedFirstDay = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;

  const monthNames = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];

  const getEventsForDate = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter(e => e.date === dateStr);
  };

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    setSelectedDate(dateStr);
    setShowForm(true);
  };

  const handleAddEvent = async () => {
    if (!title.trim() || !selectedDate) return;

    try {
      await addDoc(collection(db, 'events'), {
        title: title.trim(),
        date: selectedDate,
        description: description.trim(),
        type,
        createdAt: new Date(),
      });

      setTitle('');
      setDescription('');
      setShowForm(false);
    } catch (error) {
      console.error('Error adding event:', error);
      alert('Ошибка сохранения');
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!confirm('Удалить событие?')) return;

    try {
      await deleteDoc(doc(db, 'events', eventId));
    } catch (error) {
      console.error('Error deleting event:', error);
      alert('Ошибка удаления');
    }
  };

  const getEventTypeIcon = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'anniversary': return <Heart size={12} />;
      case 'birthday': return <Cake size={12} />;
      case 'plan': return <Calendar size={12} />;
      default: return <Calendar size={12} />;
    }
  };

  const getEventTypeColor = (type: CalendarEvent['type']) => {
    switch (type) {
      case 'anniversary': return 'var(--accent-rose)';
      case 'birthday': return '#f59e0b';
      case 'plan': return '#3b82f6';
      default: return 'var(--text-muted)';
    }
  };

  const today = new Date();
  const isToday = (day: number) => {
    return today.getFullYear() === year && today.getMonth() === month && today.getDate() === day;
  };

  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Календарь
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Наши важные даты</p>
        </div>
      </div>

      {/* Навигация по месяцам */}
      <div className="px-6 mb-4 flex items-center justify-between">
        <button onClick={handlePrevMonth} className="p-2 rounded-full" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          ←
        </button>
        <h2 className="serif text-xl font-light text-[var(--text-primary)]">
          {monthNames[month]} {year}
        </h2>
        <button onClick={handleNextMonth} className="p-2 rounded-full" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          →
        </button>
      </div>

      {/* Дни недели */}
      <div className="px-4 grid grid-cols-7 gap-1 mb-2">
        {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map(day => (
          <div key={day} className="text-center text-xs text-[var(--text-muted)] py-2">
            {day}
          </div>
        ))}
      </div>

      {/* Дни месяца */}
      <div className="px-4 grid grid-cols-7 gap-1">
        {Array.from({ length: adjustedFirstDay }).map((_, i) => (
          <div key={`empty-${i}`} className="aspect-square" />
        ))}
        
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayEvents = getEventsForDate(day);
          const hasEvents = dayEvents.length > 0;
          
          return (
            <button
              key={day}
              onClick={() => handleDayClick(day)}
              className="aspect-square rounded-lg flex flex-col items-center justify-center relative transition-all"
              style={{
                background: isToday(day) 
                  ? 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)'
                  : hasEvents 
                    ? 'var(--bg-card)'
                    : 'transparent',
                border: isToday(day) ? 'none' : '1px solid var(--border-subtle)',
              }}
            >
              <span 
                className="text-sm font-medium"
                style={{ color: isToday(day) ? 'white' : 'var(--text-primary)' }}
              >
                {day}
              </span>
              {hasEvents && (
                <div className="absolute bottom-1 flex gap-0.5">
                  {dayEvents.slice(0, 3).map((event, idx) => (
                    <div
                      key={idx}
                      className="w-1 h-1 rounded-full"
                      style={{ background: getEventTypeColor(event.type) }}
                    />
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Форма добавления события */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="fixed inset-0 z-50 flex items-end justify-center p-4"
            style={{ background: 'rgba(0, 0, 0, 0.5)' }}
            onClick={() => setShowForm(false)}
          >
            <motion.div
              initial={{ y: 100 }}
              animate={{ y: 0 }}
              exit={{ y: 100 }}
              className="w-full max-w-md rounded-t-2xl p-6"
              style={{ background: 'var(--bg-main)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="serif text-xl font-light text-[var(--text-primary)]">
                  {selectedDate}
                </h3>
                <button onClick={() => setShowForm(false)}>
                  <X size={20} className="text-[var(--text-muted)]" />
                </button>
              </div>

              {/* Список событий на эту дату */}
              {events.filter(e => e.date === selectedDate).length > 0 && (
                <div className="mb-4 space-y-2">
                  {events.filter(e => e.date === selectedDate).map(event => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-3 rounded-lg"
                      style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
                    >
                      <div className="flex items-center gap-2">
                        <div style={{ color: getEventTypeColor(event.type) }}>
                          {getEventTypeIcon(event.type)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-[var(--text-primary)]">{event.title}</p>
                          {event.description && (
                            <p className="text-xs text-[var(--text-muted)]">{event.description}</p>
                          )}
                        </div>
                      </div>
                      <button
                        onClick={() => handleDeleteEvent(event.id)}
                        className="p-1 rounded-full hover:bg-red-500/10 transition-colors"
                      >
                        <Trash2 size={14} className="text-red-500" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* Форма добавления */}
              <div className="space-y-3">
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Название события"
                  className="w-full px-3 py-2.5 rounded-lg text-sm"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />

                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Описание (необязательно)"
                  rows={2}
                  className="w-full px-3 py-2.5 rounded-lg text-sm resize-none"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />

                <div className="grid grid-cols-2 gap-2">
                  {(['anniversary', 'birthday', 'plan', 'other'] as const).map(t => (
                    <button
                      key={t}
                      onClick={() => setType(t)}
                      className="flex items-center justify-center gap-2 py-2 rounded-lg text-sm transition-all"
                      style={{
                        background: type === t ? 'var(--accent-burgundy)' : 'var(--bg-elevated)',
                        border: type === t ? 'none' : '1px solid var(--border-subtle)',
                        color: type === t ? 'white' : 'var(--text-primary)',
                      }}
                    >
                      {getEventTypeIcon(t)}
                      {t === 'anniversary' && 'Годовщина'}
                      {t === 'birthday' && 'День рождения'}
                      {t === 'plan' && 'План'}
                      {t === 'other' && 'Другое'}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleAddEvent}
                  disabled={!title.trim()}
                  className="w-full py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                  style={{ background: 'var(--accent-burgundy)' }}
                >
                  Добавить событие
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
