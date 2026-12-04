import { useEffect, useState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { uploadImage } from '@/lib/cloudinary';
import { Trash2 } from 'lucide-react';

interface Place {
  id: string;
  name: string;
  description: string;
  date: string;
  type: 'cafe' | 'park' | 'city' | 'home' | 'sea' | 'other';
  imageUrl?: string;
}

const PLACE_TYPES = [
  { type: 'cafe' as const, icon: '☕', name: 'Кафе' },
  { type: 'park' as const, icon: '🌳', name: 'Парк' },
  { type: 'city' as const, icon: '🏙️', name: 'Город' },
  { type: 'home' as const, icon: '🏠', name: 'Дом' },
  { type: 'sea' as const, icon: '🌊', name: 'Море' },
  { type: 'other' as const, icon: '📌', name: 'Другое' },
];

export const Places = () => {
  const [places, setPlaces] = useState<Place[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [type, setType] = useState<Place['type']>('cafe');
  const [placeDate, setPlaceDate] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const q = query(collection(db, 'places'), orderBy('date', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const placesData: Place[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          name: data.name,
          description: data.description || '',
          date: data.date || '',
          type: data.type || 'other',
          imageUrl: data.imageUrl || '',
        };
      });
      setPlaces(placesData);
    });
    return () => unsubscribe();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleAddPlace = async () => {
    if (!name.trim() || !placeDate) return;
    setUploading(true);

    try {
      let imageUrl = '';
      if (selectedFile) {
        const result = await uploadImage(selectedFile);
        imageUrl = result.secure_url;
      }

      await addDoc(collection(db, 'places'), {
        name: name.trim(),
        description: description.trim(),
        date: placeDate,
        type,
        imageUrl,
        createdAt: new Date(),
      });

      setName('');
      setDescription('');
      setPlaceDate('');
      setSelectedFile(null);
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка сохранения');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (placeId: string) => {
    if (!confirm('Удалить место?')) return;
    try {
      await deleteDoc(doc(db, 'places', placeId));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const formatDate = (dateStr: string) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const getTypeInfo = (t: Place['type']) => {
    return PLACE_TYPES.find(p => p.type === t) || PLACE_TYPES[5];
  };

  // ===== ЭКРАН ФОРМЫ =====
  if (showForm) {
    return (
      <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <button
            onClick={() => setShowForm(false)}
            style={{ background: 'none', border: 'none', color: '#888', fontSize: '14px', cursor: 'pointer', padding: 0 }}
          >
            ← Назад
          </button>
          <h1 style={{ fontSize: '20px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>Новое место</h1>
          <div style={{ width: '60px' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Название</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Например: Наше любимое кафе"
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#24242a', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Дата посещения</label>
            <input
              type="date"
              value={placeDate}
              onChange={(e) => setPlaceDate(e.target.value)}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#24242a', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Описание</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Почему это место особенное..."
              rows={3}
              style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#24242a', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', resize: 'none', fontFamily: 'inherit' }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '8px' }}>Тип места</label>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '8px' }}>
              {PLACE_TYPES.map(item => (
                <button
                  key={item.type}
                  onClick={() => setType(item.type)}
                  style={{
                    padding: '10px 4px',
                    borderRadius: '8px',
                    background: type === item.type ? '#8b2635' : '#24242a',
                    border: type === item.type ? 'none' : '1px solid #333',
                    color: type === item.type ? 'white' : '#ccc',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: '4px',
                  }}
                >
                  <span style={{ fontSize: '18px' }}>{item.icon}</span>
                  <span>{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '12px', color: '#888', marginBottom: '6px' }}>Фото (необязательно)</label>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
            <button
              onClick={() => fileInputRef.current?.click()}
              style={{
                width: '100%',
                padding: '14px',
                borderRadius: '8px',
                background: '#24242a',
                border: '1px dashed #444',
                color: '#888',
                fontSize: '13px',
                cursor: 'pointer',
              }}
            >
              {selectedFile ? '📷 ' + selectedFile.name : '📷 Выбрать фото'}
            </button>
          </div>

          <button
            onClick={handleAddPlace}
            disabled={!name.trim() || !placeDate || uploading}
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
              opacity: (!name.trim() || !placeDate || uploading) ? 0.5 : 1,
              marginTop: '8px',
            }}
          >
            {uploading ? 'Загрузка...' : 'Сохранить'}
          </button>
        </div>
      </div>
    );
  }

  // ===== ЭКРАН СПИСКА =====
  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>Места</h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0 0' }}>Наши любимые точки на карте</p>
        </div>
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
      </div>

      {places.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '48px', marginBottom: '12px' }}>📍</div>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет мест</p>
          <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Нажми + чтобы добавить первое</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {places.map(place => {
            const info = getTypeInfo(place.type);
            return (
              <div
                key={place.id}
                style={{ background: '#24242a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #333' }}
              >
                {place.imageUrl && (
                  <img src={place.imageUrl} alt={place.name} style={{ width: '100%', height: '160px', objectFit: 'cover', display: 'block' }} />
                )}
                <div style={{ padding: '12px', display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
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
                    {info.icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: 'white', fontSize: '15px', fontWeight: 500, marginBottom: '2px' }}>{place.name}</div>
                    <div style={{ color: '#c9a0a0', fontSize: '12px', marginBottom: '4px' }}>
                      {info.name} · {formatDate(place.date)}
                    </div>
                    {place.description && (
                      <div style={{ color: '#888', fontSize: '12px', lineHeight: 1.4 }}>{place.description}</div>
                    )}
                  </div>
                  <button
                    onClick={() => handleDelete(place.id)}
                    style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '8px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
                  >
                    <Trash2 size={14} color="#ef4444" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
