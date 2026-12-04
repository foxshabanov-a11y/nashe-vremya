import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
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
      case 'anniversary': return <Heart size={14} />;
      case 'birthday': return <Cake size={14} />;
      case 'plan': return <Calendar size={14} />;
      default: return <Calendar size={14} />;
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

  return (
    <div className="relative min-h-screen pb-20">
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
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📅</div>
            <p className="text-[var(--text-muted)]">Пока нет событий</p>
            <p className="text-xs text-[var(--text-muted)] mt-2">Нажми + чтобы добавить</p>
          </div>
        ) : (
          <div className="space-y-2">
            {events.map((event, i) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="rounded-lg p-3 flex items-center justify-between"
                style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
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
                </div>
                <button
                  onClick={() => handleDeleteEvent(event.id)}
                  className="p-2 rounded-full hover:bg-red-500/10 transition-colors flex-shrink-0"
                >
                  <Trash2 size={14} className="text-red-500" />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {showForm && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40"
              style={{ background: 'rgba(0, 0, 0, 0.5)' }}
              onClick={() => setShowForm(false)}
            />
            
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 z-50 rounded-t-2xl p-5"
              style={{ background: 'var(--bg-main)', borderTop: '1px solid var(--border-soft)' }}
            >
              <div className="w-10 h-1 rounded-full mx-auto mb-4" style={{ background: 'var(--border-subtle)' }} />
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="serif text-lg font-light text-[var(--text-primary)]">Новое событие</h3>
                <button onClick={() => setShowForm(false)}>
                  <X size={18} className="text-[var(--text-muted)]" />
                </button>
              </div>

              <div className="space-y-3">
                <input
                  type="date"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-lg text-sm"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Название"
                  className="w-full px-3 py-2.5 rounded-lg text-sm"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />

                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Описание (необязательно)"
                  className="w-full px-3 py-2.5 rounded-lg text-sm"
                  style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
                />

                <div className="grid grid-cols-4 gap-2">
                  {([
                    { type: 'anniversary' as const, icon: <Heart size={12} /> },
                    { type: 'birthday' as const, icon: <Cake size={12} /> },
                    { type: 'plan' as const, icon: <Calendar size={12} /> },
                    { type: 'other' as const, icon: <Calendar size={12} /> },
                  ]).map(item => (
                    <button
                      key={item.type}
                      onClick={() => setType(item.type)}
                      className="py-2 rounded-lg flex items-center justify-center transition-all"
                      style={{
                        background: type === item.type ? 'var(--accent-burgundy)' : 'var(--bg-elevated)',
                        border: type === item.type ? 'none' : '1px solid var(--border-subtle)',
                        color: type === item.type ? 'white' : 'var(--text-primary)',
                      }}
                    >
                      {item.icon}
                    </button>
                  ))}
                </div>

                <button
                  onClick={handleAddEvent}
                  disabled={!title.trim() || !eventDate}
                  className="w-full py-2.5 rounded-lg text-sm font-medium text-white disabled:opacity-50"
                  style={{ background: 'var(--accent-burgundy)' }}
                >
                  Сохранить
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};
