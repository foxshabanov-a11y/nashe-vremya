import { useEffect, useState, useRef } from 'react';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { uploadImage } from '@/lib/cloudinary';
import { getTelegramUser, getUserAvatar, getUserName } from '@/lib/auth';
import { Trash2, Loader2, Plus } from 'lucide-react';

interface Photo {
  id: string;
  imageUrl: string;
  publicId: string;
  caption: string;
  author: string;
  authorName: string;
  authorAvatar: string;
  createdAt: Date;
}

// Сжимаем фото перед загрузкой
const compressImage = (file: File, maxWidth = 1200, quality = 0.8): Promise<Blob> => {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    
    img.onload = () => {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        URL.revokeObjectURL(url);
        reject(new Error('Canvas не поддерживается'));
        return;
      }

      // Масштабируем, сохраняя пропорции
      let width = img.width;
      let height = img.height;
      if (width > maxWidth) {
        height = (height * maxWidth) / width;
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;
      ctx.drawImage(img, 0, 0, width, height);
      URL.revokeObjectURL(url);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error('Ошибка сжатия'));
        },
        'image/jpeg',
        quality
      );
    };

    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Ошибка загрузки изображения'));
    };

    img.src = url;
  });
};

export const Photos = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const currentUser = getTelegramUser();

  useEffect(() => {
    const q = query(collection(db, 'photos'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const photosData: Photo[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          imageUrl: data.imageUrl,
          publicId: data.publicId,
          caption: data.caption || '',
          author: data.author || 'me',
          authorName: data.authorName || '',
          authorAvatar: data.authorAvatar || '',
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      });
      setPhotos(photosData);
    });
    return () => unsubscribe();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Проверяем размер (макс 10MB)
      if (file.size > 10 * 1024 * 1024) {
        alert('Фото слишком большое. Максимум 10MB.');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleAdd = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      // Сжимаем фото перед загрузкой
      const compressedBlob = await compressImage(selectedFile);
      const compressedFile = new File([compressedBlob], selectedFile.name, { type: 'image/jpeg' });
      
      const result = await uploadImage(compressedFile);
      await addDoc(collection(db, 'photos'), {
        imageUrl: result.secure_url,
        publicId: result.public_id,
        caption,
        author: currentUser?.id ? String(currentUser.id) : 'me',
        authorName: getUserName(),
        authorAvatar: getUserAvatar() || '',
        createdAt: new Date(),
      });
      setSelectedFile(null);
      setCaption('');
      setShowForm(false);
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка загрузки фото');
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (photoId: string) => {
    if (!confirm('Удалить фото?')) return;
    try {
      await deleteDoc(doc(db, 'photos', photoId));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const Avatar = ({ url, name, size = 24 }: { url?: string; name: string; size?: number }) => {
    if (url) {
      return <img src={url} alt={name} style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(201, 160, 160, 0.3)' }} />;
    }
    return (
      <div style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', background: 'linear-gradient(135deg, #8b2635 0%, #c9a0a0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: `${size * 0.45}px`, fontWeight: 600, border: '2px solid rgba(201, 160, 160, 0.3)' }}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>Фото</h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0 0' }}>Наши моменты</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          style={{ width: '44px', height: '44px', borderRadius: '22px', background: '#8b2635', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
        >
          +
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#24242a', borderRadius: '12px', padding: '16px', marginBottom: '20px', border: '1px solid #333' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ color: '#c9a0a0', fontSize: '16px', fontWeight: 500 }}>Новое фото</span>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: '#888', fontSize: '20px', cursor: 'pointer', padding: '4px 8px' }}>✕</button>
          </div>

          <input 
            ref={fileInputRef} 
            type="file" 
            accept="image/*" 
            onChange={handleFileSelect} 
            style={{ display: 'none' }} 
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            style={{ width: '100%', padding: '32px', borderRadius: '8px', background: '#1a1a1f', border: '2px dashed #444', color: '#888', fontSize: '14px', cursor: 'pointer', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}
          >
            {selectedFile ? (
              <>
                <span style={{ fontSize: '32px' }}>📷</span>
                <span>{selectedFile.name}</span>
              </>
            ) : (
              <>
                <span style={{ fontSize: '32px' }}>📸</span>
                <span>Выбрать фото или сфотографировать</span>
              </>
            )}
          </button>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Подпись к фото (необязательно)"
            style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', marginBottom: '12px' }}
          />

          <button
            onClick={handleAdd}
            disabled={!selectedFile || uploading}
            style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#8b2635', border: 'none', color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer', opacity: (!selectedFile || uploading) ? 0.5 : 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
          >
            {uploading ? <><Loader2 size={16} /> Загрузка...</> : 'Сохранить'}
          </button>
        </div>
      )}

      {photos.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '56px', marginBottom: '12px' }}>📸</div>
          <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет фото</p>
          <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Нажми + чтобы добавить первое</p>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
          {photos.map((photo) => (
            <div key={photo.id} style={{ background: '#24242a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #333', position: 'relative' }}>
              <button
                onClick={() => handleDelete(photo.id)}
                style={{ position: 'absolute', top: '8px', right: '8px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '20px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}
              >
                <Trash2 size={14} color="#ef4444" />
              </button>
              <img src={photo.imageUrl} alt="" style={{ width: '100%', height: '180px', objectFit: 'cover', display: 'block' }} />
              {photo.caption && <p style={{ fontSize: '12px', color: '#ccc', padding: '8px 10px 0 10px', margin: 0 }}>{photo.caption}</p>}
              <div style={{ padding: '10px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '10px', color: '#666' }}>
                  {photo.createdAt.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ fontSize: '10px', color: '#888' }}>{photo.authorName}</span>
                  <Avatar url={photo.authorAvatar} name={photo.authorName || 'Я'} size={20} />
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
