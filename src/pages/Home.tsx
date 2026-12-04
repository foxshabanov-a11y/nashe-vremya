import { useEffect, useState } from 'react';
import { db } from '@/lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';
import { getUserName } from '@/lib/auth';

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

  useEffect(() => {
    const updateTimers = () => {
      const now = new Date().getTime();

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

  const TimerBlock = ({ label, time, dateStr, onEdit, gradient }: { 
    label: string; 
    time: { days: number; hours: number; minutes: number; seconds: number }; 
    dateStr: string; 
    onEdit: () => void;
    gradient: string;
  }) => (
    <div style={{ marginBottom: '20px' }}>
      <div style={{ textAlign: 'center', marginBottom: '16px' }}>
        <p style={{ 
          fontSize: '11px', 
          color: '#888', 
          margin: '0 0 6px 0', 
          textTransform: 'uppercase', 
          letterSpacing: '2px',
          fontWeight: 600
        }}>{label}</p>
        {dateStr && (
          <p style={{ 
            fontSize: '16px', 
            color: 'white', 
            margin: 0, 
            fontFamily: 'serif',
            textShadow: '0 2px 10px rgba(201, 160, 160, 0.3)'
          }}>{formatDate(dateStr)}</p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '10px' }}>
        {[
          { value: time.days, label: 'дней' },
          { value: time.hours, label: 'часов' },
          { value: time.minutes, label: 'минут' },
          { value: time.seconds, label: 'секунд' },
        ].map((item, i) => (
          <div 
            key={i} 
            style={{ 
              background: gradient,
              borderRadius: '12px', 
              padding: '16px 8px', 
              textAlign: 'center',
              boxShadow: '0 4px 20px rgba(139, 38, 53, 0.3)',
              border: '1px solid rgba(255, 255, 255, 0.1)',
              position: 'relative',
              overflow: 'hidden'
            }}
          >
            <div style={{ 
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              height: '2px',
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)'
            }} />
            <div style={{ 
              fontSize: '32px', 
              fontWeight: 200, 
              color: 'white', 
              lineHeight: 1,
              textShadow: '0 2px 10px rgba(0,0,0,0.5)',
              fontFamily: 'serif'
            }}>{item.value}</div>
            <div style={{ 
              fontSize: '9px', 
              color: 'rgba(255,255,255,0.7)', 
              marginTop: '8px',
              textTransform: 'uppercase',
              letterSpacing: '1px'
            }}>{item.label}</div>
          </div>
        ))}
      </div>

      <button
        onClick={onEdit}
        style={{
          width: '100%',
          padding: '12px',
          borderRadius: '10px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          color: 'rgba(255,255,255,0.6)',
          fontSize: '12px',
          cursor: 'pointer',
          marginTop: '12px',
          transition: 'all 0.3s ease',
          backdropFilter: 'blur(10px)'
        }}
      >
        ✏️ Изменить дату
      </button>
    </div>
  );

  const EditForm = ({ tempDate, setTempDate, onSave, onCancel }: { 
    tempDate: string; 
    setTempDate: (v: string) => void; 
    onSave: () => void; 
    onCancel: () => void 
  }) => (
    <div style={{ 
      display: 'flex', 
      flexDirection: 'column', 
      gap: '12px', 
      padding: '16px',
      background: 'rgba(255,255,255,0.03)',
      borderRadius: '12px',
      border: '1px solid rgba(255,255,255,0.1)',
      backdropFilter: 'blur(10px)'
    }}>
      <input
        type="date"
        value={tempDate}
        onChange={(e) => setTempDate(e.target.value)}
        style={{ 
          width: '100%', 
          padding: '14px', 
          borderRadius: '10px', 
          background: 'rgba(0,0,0,0.3)', 
          border: '1px solid rgba(255,255,255,0.15)', 
          color: 'white', 
          fontSize: '15px', 
          boxSizing: 'border-box', 
          textAlign: 'center',
          outline: 'none'
        }}
      />
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
        <button 
          onClick={onSave} 
          disabled={!tempDate} 
          style={{ 
            padding: '12px', 
            borderRadius: '10px', 
            background: 'linear-gradient(135deg, #8b2635 0%, #a03040 100%)', 
            border: 'none', 
            color: 'white', 
            fontSize: '13px', 
            fontWeight: 600, 
            cursor: 'pointer', 
            opacity: !tempDate ? 0.5 : 1,
            boxShadow: '0 4px 15px rgba(139, 38, 53, 0.4)',
            transition: 'all 0.3s ease'
          }}
        >
          ✓ Сохранить
        </button>
        <button 
          onClick={onCancel} 
          style={{ 
            padding: '12px', 
            borderRadius: '10px', 
            background: 'rgba(255,255,255,0.05)', 
            border: '1px solid rgba(255,255,255,0.1)', 
            color: 'rgba(255,255,255,0.7)', 
            fontSize: '13px', 
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          ✕ Отмена
        </button>
      </div>
    </div>
  );

  return (
    <div style={{ 
      padding: '24px 16px 100px 16px', 
      minHeight: '100vh', 
      background: 'linear-gradient(180deg, #0f0f14 0%, #1a1a1f 50%, #0f0f14 100%)',
      position: 'relative',
      overflow: 'hidden'
    }}>
      <div style={{
        position: 'absolute',
        top: '-50%',
        left: '-50%',
        width: '200%',
        height: '200%',
        background: 'radial-gradient(circle at 20% 30%, rgba(139, 38, 53, 0.15) 0%, transparent 50%), radial-gradient(circle at 80% 70%, rgba(201, 160, 160, 0.1) 0%, transparent 50%)',
        pointerEvents: 'none',
        animation: 'pulse 8s ease-in-out infinite'
      }} />

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 1; transform: scale(1.05); }
        }
      `}</style>

      <div style={{ position: 'relative', zIndex: 1 }}>
        {/* Заголовок с аватарками */}
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #8b2635 0%, #c9a0a0 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 600,
              border: '3px solid rgba(201, 160, 160, 0.4)',
              boxShadow: '0 4px 15px rgba(139, 38, 53, 0.4)',
            }}>
              {getUserName().charAt(0).toUpperCase()}
            </div>
            <div style={{ fontSize: '20px', color: '#c9a0a0' }}>💕</div>
            <div style={{
              width: '56px',
              height: '56px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #c9a0a0 0%, #8b2635 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 600,
              border: '3px solid rgba(201, 160, 160, 0.4)',
              boxShadow: '0 4px 15px rgba(139, 38, 53, 0.4)',
            }}>
              ♥
            </div>
          </div>
          <h1 style={{ 
            fontSize: '36px', 
            fontWeight: 200, 
            background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 50%, #8b2635 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
            margin: '0 0 8px 0', 
            fontFamily: 'serif',
            letterSpacing: '-1px'
          }}>Наше время</h1>
          <p style={{ 
            fontSize: '13px', 
            color: 'rgba(255,255,255,0.5)', 
            margin: 0,
            letterSpacing: '1px'
          }}>Два наших отсчёта</p>
        </div>

        {/* ВЕРХНИЙ БЛОК: Обратный отсчёт ДО даты */}
        <div style={{ 
          background: 'linear-gradient(135deg, rgba(139, 38, 53, 0.1) 0%, rgba(36, 36, 42, 0.8) 100%)',
          borderRadius: '20px', 
          padding: '20px', 
          border: '1px solid rgba(201, 160, 160, 0.2)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)',
          marginBottom: '20px'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>⏳</span>
              <span style={{ 
                fontSize: '14px', 
                color: '#c9a0a0', 
                fontWeight: 600,
                letterSpacing: '0.5px'
              }}>До события</span>
            </div>
            {eventReached && (
              <span style={{ 
                fontSize: '11px', 
                color: '#4ade80',
                background: 'rgba(74, 222, 128, 0.1)',
                padding: '4px 10px',
                borderRadius: '20px',
                border: '1px solid rgba(74, 222, 128, 0.3)'
              }}>🎉 Наступило!</span>
            )}
          </div>

          {editingTarget ? (
            <EditForm tempDate={tempTarget} setTempDate={setTempTarget} onSave={handleSaveTarget} onCancel={() => setEditingTarget(false)} />
          ) : targetDate ? (
            <TimerBlock 
              label="Осталось" 
              time={countdown} 
              dateStr={targetDate} 
              onEdit={() => setEditingTarget(true)}
              gradient="linear-gradient(135deg, rgba(139, 38, 53, 0.3) 0%, rgba(160, 48, 64, 0.2) 100%)"
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 16px 0' }}>Дата не выбрана</p>
              <button 
                onClick={() => setEditingTarget(true)} 
                style={{ 
                  padding: '12px 24px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #8b2635 0%, #a03040 100%)', 
                  border: 'none', 
                  color: 'white', 
                  fontSize: '13px', 
                  fontWeight: 600, 
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(139, 38, 53, 0.4)',
                  transition: 'all 0.3s ease'
                }}
              >
                📅 Выбрать дату
              </button>
            </div>
          )}
        </div>

        {/* НИЖНИЙ БЛОК: Отсчёт ПОСЛЕ даты */}
        <div style={{ 
          background: 'linear-gradient(135deg, rgba(201, 160, 160, 0.1) 0%, rgba(36, 36, 42, 0.8) 100%)',
          borderRadius: '20px', 
          padding: '20px', 
          border: '1px solid rgba(201, 160, 160, 0.15)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3), inset 0 1px 0 rgba(255,255,255,0.1)',
          backdropFilter: 'blur(20px)'
        }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            justifyContent: 'space-between', 
            marginBottom: '16px',
            paddingBottom: '12px',
            borderBottom: '1px solid rgba(255,255,255,0.05)'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>💖</span>
              <span style={{ 
                fontSize: '14px', 
                color: '#c9a0a0', 
                fontWeight: 600,
                letterSpacing: '0.5px'
              }}>Мы вместе</span>
            </div>
          </div>

          {editingStart ? (
            <EditForm tempDate={tempStart} setTempDate={setTempStart} onSave={handleSaveStart} onCancel={() => setEditingStart(false)} />
          ) : startDate ? (
            <TimerBlock 
              label="Прошло" 
              time={elapsed} 
              dateStr={startDate} 
              onEdit={() => setEditingStart(true)}
              gradient="linear-gradient(135deg, rgba(201, 160, 160, 0.25) 0%, rgba(160, 128, 128, 0.15) 100%)"
            />
          ) : (
            <div style={{ textAlign: 'center', padding: '24px' }}>
              <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: '13px', margin: '0 0 16px 0' }}>Дата не выбрана</p>
              <button 
                onClick={() => setEditingStart(true)} 
                style={{ 
                  padding: '12px 24px', 
                  borderRadius: '12px', 
                  background: 'linear-gradient(135deg, #8b2635 0%, #a03040 100%)', 
                  border: 'none', 
                  color: 'white', 
                  fontSize: '13px', 
                  fontWeight: 600, 
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(139, 38, 53, 0.4)',
                  transition: 'all 0.3s ease'
                }}
              >
                📅 Выбрать дату
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
