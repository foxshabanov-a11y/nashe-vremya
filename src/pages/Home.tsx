import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

export const Home = () => {
  const [targetDate, setTargetDate] = useState<string>('');
  const [startDate, setStartDate] = useState<string>('');
  const [editingTarget, setEditingTarget] = useState(false);
  const [editingStart, setEditingStart] = useState(false);
  const [tempTarget, setTempTarget] = useState('');
  const [tempStart, setTempStart] = useState('');
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [elapsed, setElapsed] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  const [eventReached, setEventReached] = useState(false);

  // Загружаем обе даты из Firebase
  useEffect(() => {
    const docRef = doc(db, 'settings', 'relationship');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setTargetDate(data.targetDate || '');
        setStartDate(data.startDate || '');
        setTempTarget(data.targetDate || '');
        setTempStart(data.startDate || '');
      }
    });
    return () => unsubscribe();
  }, []);

  // Обновляем оба таймера каждую секунду
  useEffect(() => {
    const updateTimers = () => {
      const now = new Date().getTime();

      // Обратный отсчёт ДО даты
      if (targetDate) {
        const target = new Date(targetDate).getTime();
        const diff = target - now;
        if (diff <= 0) {
          setEventReached(true);
          setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        } else {
          setEventReached(false);
          setCountdown({
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((diff % (1000 * 60)) / 1000),
          });
        }
      }

      // Прямой отсчёт ПОСЛЕ даты
      if (startDate) {
        const start = new Date(startDate).getTime();
        const diff = now - start;
        if (diff > 0) {
          setElapsed({
            days: Math.floor(diff / (1000 * 60 * 60 * 24)),
            hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
            minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
            seconds: Math.floor((diff % (1000 * 60)) / 1000),
          });
        }
      }
    };

    updateTimers();
    const interval = setInterval(updateTimers, 1000);
    return () => clearInterval(interval);
  }, [targetDate, startDate]);

  const handleSaveTarget = async () => {
    if (!tempTarget) return;
    try {
      await setDoc(doc(db, 'settings', 'relationship'), { targetDate: tempTarget }, { merge: true });
      setTargetDate(tempTarget);
      setEditingTarget(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка сохранения');
    }
  };

  const handleSaveStart = async () => {
    if (!tempStart) return;
    try {
      await setDoc(doc(db, 'settings', 'relationship'), { startDate: tempStart }, { merge: true });
      setStartDate(tempStart);
      setEditingStart(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка сохранения');
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const TimerBlock = ({ label, time, dateStr, onEdit }: { label: string; time: { days: number; hours: number; minutes: number; seconds: number }; dateStr: string; onEdit: () => void }) => (
    <div style={{ width: '100%', marginBottom: '24px' }}>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <p style={{ fontSize: '11px', color: '#888', margin: '0 0 4px 0', textTransform: 'uppercase', letterSpacing: '1px' }}>{label}</p>
        {dateStr && <p style={{ fontSize: '15px', color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>{formatDate(dateStr)}</p>}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '8px' }}>
        {[
          { value: time.days, label: 'дн' },
          { value: time.hours, label: 'ч' },
          { value: time.minutes, label: 'мин' },
          { value: time.seconds, label: 'сек' },
        ].map((item, i) => (
          <div key={i} style={{ background: '#24242a', borderRadius: '10px', padding: '12px 8px', textAlign: 'center', border: '1px solid #333' }}>
            <div style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', lineHeight: 1 }}>{item.value}</div>
            <div style={{ fontSize: '10px', color: '#888', marginTop: '6px' }}>{item.label}</div>
          </div>
        ))}
      </div>

      <button
        onClick={onEdit}
        style={{
          width: '100%',
          padding: '10px',
          borderRadius: '8px',
          background: 'transparent',
          border: '1px solid #333',
          color: '#888',
          fontSize: '12px',
          cursor: 'pointer',
          marginTop: '12px',
        }}
      >
        Изменить дату
      </button>
    </div>
  );

  const EditForm = ({ tempDate, setTempDate, onSave, onCancel }: { tempDate: string; setTempDate: (v: string) => void; onSave: () => void; onCancel: () => void }) => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
      <input
        type="date"
        value={tempDate}
        onChange={(e) => setTempDate(e.target.value)}
        style={{ width: '100%', padding: '12px', borderRadius: '10px', background: '#24242a', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', textAlign: 'center' }}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
        <button onClick={onSave} disabled={!tempDate} style={{ padding: '12px', borderRadius: '10px', background: '#8b2635', border: 'none', color: 'white', fontSize: '13px', fontWeight: 500, cursor: 'pointer', opacity: !tempDate ? 0.5 : 1 }}>Сохранить</button>
        <button onClick={onCancel} style={{ padding: '12px', borderRadius: '10px', background: 'transparent', border: '1px solid #333', color: '#888', fontSize: '13px', cursor: 'pointer' }}>Отмена</button>
      </div>
    </div>
  );

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: '0 0 4px 0', fontFamily: 'serif', textAlign: 'center' }}>Наше время</h1>
      <p style={{ fontSize: '12px', color: '#888', margin: '0 0 32px 0', textAlign: 'center' }}>Два наших отсчёта</p>

      {/* ВЕРХНИЙ БЛОК: Обратный отсчёт ДО даты */}
      <div style={{ background: '#24242a', borderRadius: '14px', padding: '16px', border: '1px solid #333', marginBottom: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: '#c9a0a0', fontWeight: 500 }}>⏳ До события</span>
          {eventReached && <span style={{ fontSize: '11px', color: '#4ade80' }}>🎉 Наступило!</span>}
        </div>

        {editingTarget ? (
          <EditForm tempDate={tempTarget} setTempDate={setTempTarget} onSave={handleSaveTarget} onCancel={() => setEditingTarget(false)} />
        ) : targetDate ? (
          <TimerBlock label="Осталось" time={countdown} dateStr={targetDate} onEdit={() => setEditingTarget(true)} />
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p style={{ color: '#888', fontSize: '13px', margin: '0 0 12px 0' }}>Дата не выбрана</p>
            <button onClick={() => setEditingTarget(true)} style={{ padding: '10px 20px', borderRadius: '8px', background: '#8b2635', border: 'none', color: 'white', fontSize: '13px', cursor: 'pointer' }}>Выбрать дату</button>
          </div>
        )}
      </div>

      {/* НИЖНИЙ БЛОК: Отсчёт ПОСЛЕ даты */}
      <div style={{ background: '#24242a', borderRadius: '14px', padding: '16px', border: '1px solid #333' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
          <span style={{ fontSize: '13px', color: '#c9a0a0', fontWeight: 500 }}>💖 Мы вместе</span>
        </div>

        {editingStart ? (
          <EditForm tempDate={tempStart} setTempDate={setTempStart} onSave={handleSaveStart} onCancel={() => setEditingStart(false)} />
        ) : startDate ? (
          <TimerBlock label="Прошло" time={elapsed} dateStr={startDate} onEdit={() => setEditingStart(true)} />
        ) : (
          <div style={{ textAlign: 'center', padding: '20px' }}>
            <p style={{ color: '#888', fontSize: '13px', margin: '0 0 12px 0' }}>Дата не выбрана</p>
            <button onClick={() => setEditingStart(true)} style={{ padding: '10px 20px', borderRadius: '8px', background: '#8b2635', border: 'none', color: 'white', fontSize: '13px', cursor: 'pointer' }}>Выбрать дату</button>
          </div>
        )}
      </div>
    </div>
  );
};
