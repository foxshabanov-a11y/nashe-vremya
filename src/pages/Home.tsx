import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, getDoc, onSnapshot } from 'firebase/firestore';

export const Home = () => {
  const [startDate, setStartDate] = useState<string>('');
  const [editing, setEditing] = useState(false);
  const [tempDate, setTempDate] = useState('');
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  // Загружаем дату из Firebase
  useEffect(() => {
    const docRef = doc(db, 'settings', 'relationship');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setStartDate(data.startDate || '');
        setTempDate(data.startDate || '');
      }
    });
    return () => unsubscribe();
  }, []);

  // Обновляем счётчик каждую секунду
  useEffect(() => {
    if (!startDate) return;

    const updateTimer = () => {
      const start = new Date(startDate).getTime();
      const now = new Date().getTime();
      const diff = now - start;

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, [startDate]);

  const handleSaveDate = async () => {
    if (!tempDate) return;
    try {
      await setDoc(doc(db, 'settings', 'relationship'), { startDate: tempDate }, { merge: true });
      setStartDate(tempDate);
      setEditing(false);
    } catch (error) {
      console.error('Error saving date:', error);
      alert('Ошибка сохранения');
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
      {/* Заголовок */}
      <h1 style={{ fontSize: '32px', fontWeight: 300, color: '#c9a0a0', margin: '0 0 8px 0', fontFamily: 'serif', textAlign: 'center' }}>
        Наше время
      </h1>
      <p style={{ fontSize: '14px', color: '#888', margin: '0 0 40px 0', textAlign: 'center' }}>
        {editing ? 'Выбери дату начала' : 'Сколько мы вместе'}
      </p>

      {/* Счётчик или форма редактирования */}
      {!startDate || editing ? (
        <div style={{ width: '100%', maxWidth: '320px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <input
            type="date"
            value={tempDate}
            onChange={(e) => setTempDate(e.target.value)}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              background: '#24242a',
              border: '1px solid #333',
              color: 'white',
              fontSize: '16px',
              boxSizing: 'border-box',
              textAlign: 'center',
            }}
          />
          <button
            onClick={handleSaveDate}
            disabled={!tempDate}
            style={{
              width: '100%',
              padding: '14px',
              borderRadius: '12px',
              background: '#8b2635',
              border: 'none',
              color: 'white',
              fontSize: '14px',
              fontWeight: 500,
              cursor: 'pointer',
              opacity: !tempDate ? 0.5 : 1,
            }}
          >
            Сохранить дату
          </button>
          {startDate && (
            <button
              onClick={() => setEditing(false)}
              style={{
                width: '100%',
                padding: '12px',
                borderRadius: '12px',
                background: 'transparent',
                border: '1px solid #333',
                color: '#888',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              Отмена
            </button>
          )}
        </div>
      ) : (
        <div style={{ width: '100%', maxWidth: '320px' }}>
          {/* Большие цифры */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '24px' }}>
            <div style={{ background: '#24242a', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid #333' }}>
              <div style={{ fontSize: '48px', fontWeight: 300, color: '#c9a0a0', lineHeight: 1 }}>{timeLeft.days}</div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>дней</div>
            </div>
            <div style={{ background: '#24242a', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid #333' }}>
              <div style={{ fontSize: '48px', fontWeight: 300, color: '#c9a0a0', lineHeight: 1 }}>{timeLeft.hours}</div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>часов</div>
            </div>
            <div style={{ background: '#24242a', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid #333' }}>
              <div style={{ fontSize: '48px', fontWeight: 300, color: '#c9a0a0', lineHeight: 1 }}>{timeLeft.minutes}</div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>минут</div>
            </div>
            <div style={{ background: '#24242a', borderRadius: '12px', padding: '20px', textAlign: 'center', border: '1px solid #333' }}>
              <div style={{ fontSize: '48px', fontWeight: 300, color: '#c9a0a0', lineHeight: 1 }}>{timeLeft.seconds}</div>
              <div style={{ fontSize: '12px', color: '#888', marginTop: '8px' }}>секунд</div>
            </div>
          </div>

          {/* Дата начала */}
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <p style={{ fontSize: '12px', color: '#888', margin: '0 0 4px 0' }}>С</p>
            <p style={{ fontSize: '16px', color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>{formatDate(startDate)}</p>
          </div>

          {/* Кнопка изменить дату */}
          <button
            onClick={() => setEditing(true)}
            style={{
              width: '100%',
              padding: '12px',
              borderRadius: '12px',
              background: 'transparent',
              border: '1px solid #333',
              color: '#888',
              fontSize: '13px',
              cursor: 'pointer',
            }}
          >
            Изменить дату
          </button>
        </div>
      )}
    </div>
  );
};
