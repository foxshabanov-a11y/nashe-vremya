import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Heart, Cake, Calendar, Trash2 } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description?: string;
  type: 'anniversary' | 'birthday' | 'plan' | 'other';
}

export const Calendar = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<CalendarEvent['type']>('anniversary');
  const [eventDate, setEventDate] = useState('');
  const [showForm, setShowForm] = useState(false);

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
      case 'anniversary': return '❤️';
      case 'birthday': return '🎂';
      case 'plan': return '📅';
      default: return '📌';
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

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      {/* Заголовок */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>
            Календарь
          </h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0 0' }}>Наши важные даты</p>
        </div>
        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '22px',
              background: '#8b2635',
              border: 'none',
              color: 'white',
              fontSize: '24px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            +
          </button>
        )}
      </div>

      {/* Форма добавления — обычный блок в потоке */}
      {showForm && (
        <div style={{
          background: '#24242a',
          borderRadius: '12px',
          padding: '16px',
          marginBottom: '20px',
          border: '1px solid #333',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ color: '#c9a0a0', fontSize: '16px', fontWeight: 500 }}>Новое событие</span>
            <button
              onClick={() => setShowForm(false)}
              style={{
                background: 'none',
                border: 'none',
                color: '#888',
                fontSize: '20px',
                cursor: 'pointer',
                padding: '4px 8px',
              }}
            >
              ✕
            </button>
          </div>

          {/* Дата */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Дата</label>
            <input
              type="date"
              value={eventDate}
              onChange={(e) => setEventDate(e.target.value)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: '#1a1a1f',
                border: '1px solid #333',
                color: 'white',
                fontSize: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Название */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Название</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Например: Годовщина"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: '#1a1a1f',
                border: '1px solid #333',
                color: 'white',
                fontSize: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Описание */}
          <div style={{ marginBottom: '12px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Описание (необязательно)</label>
            <input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Дополнительная информация"
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '8px',
                background: '#1a1a1f',
                border: '1px solid #333',
                color: 'white',
                fontSize: '14px',
                boxSizing: 'border-box',
              }}
            />
          </div>

          {/* Тип */}
          <div style={{ marginBottom: '16px' }}>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Тип</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              {(['anniversary', 'birthday', 'plan', 'other'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  style={{
                    padding: '10px',
                    borderRadius: '8px',
                    background: type === t ? '#8b2635' : '#1a1a1f',
                    border: type === t ? 'none' : '1px solid #333',
                    color: type === t ? 'white' : '#ccc',
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px',
                  }}
                >
                  <span>{getEventTypeIcon(t)}</span>
                  <span>{getEventTypeName(t)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Кнопка сохранить */}
          <button
            onClick={handleAddEvent}
            disabled={!title.trim() || !eventDate}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '8px',
              background: '#8b2635',
              border: 'none',
              color: 'white',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              opacity: (!title.trim() || !eventDate) ? 0.5 : 1,
            }}
          >
            Сохранить
          </button>
        </div>
      )}

      {/* Список событий */}
      {events.length === 0 && !showForm ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📅</div>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет событий</p>
          <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Нажми + чтобы добавить</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {events.map(event => (
            <div
              key={event.id}
              style={{
                background: '#24242a',
                borderRadius: '12px',
                padding: '12px',
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                border: '1px solid #333',
              }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                background: '#1a1a1f',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '20px',
                flexShrink: 0,
              }}>
                {getEventTypeIcon(event.type)}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: 'white', fontSize: '14px', fontWeight: 500, marginBottom: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {event.title}
                </div>
                <div style={{ color: '#c9a0a0', fontSize: '12px' }}>
                  {formatDate(event.date)}
                </div>
                {event.description && (
                  <div style={{ color: '#888', fontSize: '11px', marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {event.description}
                  </div>
                )}
              </div>
              <button
                onClick={() => handleDeleteEvent(event.id)}
                style={{
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Trash2 size={14} color="#ef4444" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
