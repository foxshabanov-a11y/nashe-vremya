import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { uploadImage } from '@/lib/cloudinary';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Plus, Upload, X, Loader2, Trash2 } from 'lucide-react';
import { getTelegramUser, getUserAvatar, getUserName } from '@/lib/auth';

interface Photo {
  id: string;
  url: string;
  caption: string;
  date: string;
  author: string;
  authorName: string;
  authorAvatar: string;
}

export const Photos = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [showUpload, setShowUpload] = useState(false);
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
          url: data.url,
          caption: data.caption || 'Без подписи',
          date: data.date || new Date().toISOString().split('T')[0],
          author: data.author || 'me',
          authorName: data.authorName || '',
          authorAvatar: data.authorAvatar || '',
        };
      });
      setPhotos(photosData);
    });

    return () => unsubscribe();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setSelectedFile(file);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const result = await uploadImage(selectedFile);
      await addDoc(collection(db, 'photos'), {
        url: result.secure_url,
        publicId: result.public_id,
        caption: caption || 'Без подписи',
        author: currentUser?.id ? String(currentUser.id) : 'me',
        authorName: getUserName(),
        authorAvatar: getUserAvatar() || '',
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date(),
      });
      setSelectedFile(null);
      setCaption('');
      setShowUpload(false);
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

  const Avatar = ({ url, name, size = 20 }: { url?: string; name: string; size?: number }) => {
    if (url) {
      return (
        <img src={url} alt={name} style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(201, 160, 160, 0.3)' }} />
      );
    }
    return (
      <div style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', background: 'linear-gradient(135deg, #8b2635 0%, #c9a0a0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: `${size * 0.5}px`, fontWeight: 600, border: '2px solid rgba(201, 160, 160, 0.3)' }}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>Фотографии</h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0 0' }}>Наши моменты</p>
        </div>
        <button onClick={() => setShowUpload(true)} style={{ width: '44px', height: '44px', borderRadius: '22px', background: '#8b2635', border: 'none', color: 'white', fontSize: '24px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>+</button>
      </div>

      {showUpload && (
        <div style={{ background: '#24242a', borderRadius: '12px', padding: '16px', marginBottom: '20px', border: '1px solid #333' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <span style={{ color: '#c9a0a0', fontSize: '16px', fontWeight: 500 }}>Загрузить фото</span>
            <button onClick={() => setShowUpload(false)} style={{ background: 'none', border: 'none', color: '#888', fontSize: '20px', cursor: 'pointer', padding: '4px 8px' }}>✕</button>
          </div>
          <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} style={{ display: 'none' }} />
          <button onClick={() => fileInputRef.current?.click()} style={{ width: '100%', padding: '32px', borderRadius: '8px', background: '#1a1a1f', border: '2px dashed #444', color: '#888', fontSize: '14px', cursor: 'pointer', marginBottom: '12px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
            {selectedFile ? (<><span style={{ fontSize: '32px' }}>📷</span><span>{selectedFile.name}</span></>) : (<><Upload size={24} /><span>Нажми, чтобы выбрать фото</span></>)}
          </button>
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Подпись к фото (необязательно)" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', marginBottom: '12px' }} />
          <button onClick={handleUpload} disabled={!selectedFile || uploading} style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#8b2635', border: 'none', color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer', opacity: (!selectedFile || uploading) ? 0.5 : 1 }}>
            {uploading ? 'Загрузка...' : 'Загрузить'}
          </button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {photos.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '56px', marginBottom: '12px' }}>📸</div>
            <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет фотографий</p>
            <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Нажми + чтобы добавить первую</p>
          </div>
        ) : (
          photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              style={{ background: '#24242a', borderRadius: '12px', overflow: 'hidden', border: '1px solid #333', position: 'relative' }}
            >
              <button onClick={() => handleDelete(photo.id)} style={{ position: 'absolute', top: '10px', right: '10px', background: 'rgba(0,0,0,0.6)', border: 'none', borderRadius: '20px', padding: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 2 }}>
                <Trash2 size={16} color="#ef4444" />
              </button>
              <img src={photo.url} alt={photo.caption} style={{ width: '100%', height: '240px', objectFit: 'cover', display: 'block' }} />
              <div style={{ padding: '12px' }}>
                <p style={{ fontSize: '13px', color: '#eee', margin: '0 0 8px 0' }}>{photo.caption}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '11px', color: '#666' }}>{photo.date}</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ fontSize: '11px', color: '#888' }}>{photo.authorName || 'Я'}</span>
                    <Avatar url={photo.authorAvatar} name={photo.authorName || 'Я'} size={20} />
                  </div>
                </div>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
