import { useEffect, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { uploadImage } from '@/lib/cloudinary';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';
import { Plus, Upload, X, Loader2, Trash2 } from 'lucide-react';

interface Photo {
  id: string;
  url: string;
  caption: string;
  date: string;
  author: string;
}

export const Photos = () => {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [caption, setCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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
        };
      });
      setPhotos(photosData);
    });

    return () => unsubscribe();
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
    }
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
        author: 'me',
        date: new Date().toISOString().split('T')[0],
        createdAt: new Date(),
      });

      setSelectedFile(null);
      setCaption('');
      setShowUpload(false);
    } catch (error) {
      console.error('Upload error:', error);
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
      console.error('Error deleting photo:', error);
      alert('Ошибка удаления');
    }
  };

  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Фотографии
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Наши моменты</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="w-11 h-11 rounded-full flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}
        >
          <Plus size={20} color="white" />
        </button>
      </div>

      {showUpload && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-6 mb-4 rounded-[var(--radius-lg)] p-4"
          style={{ background: 'var(--bg-card)', border: '1px solid var(--border-soft)' }}
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Загрузить фото</span>
            <button onClick={() => setShowUpload(false)}>
              <X size={18} className="text-[var(--text-muted)]" />
            </button>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            className="hidden"
          />

          <button
            onClick={() => fileInputRef.current?.click()}
            className="w-full py-8 mb-3 rounded-[var(--radius-sm)] border-2 border-dashed flex flex-col items-center justify-center"
            style={{ borderColor: 'var(--border-subtle)', background: 'var(--bg-elevated)' }}
          >
            {selectedFile ? (
              <>
                <div className="text-4xl mb-2">📷</div>
                <p className="text-sm text-[var(--text-primary)]">{selectedFile.name}</p>
              </>
            ) : (
              <>
                <Upload size={24} className="text-[var(--text-muted)] mb-2" />
                <p className="text-sm text-[var(--text-muted)]">Нажми, чтобы выбрать фото</p>
              </>
            )}
          </button>

          <input
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Подпись к фото (необязательно)"
            className="w-full px-3 py-2.5 mb-3 rounded-[var(--radius-sm)] text-sm"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }}
          />

          <button
            onClick={handleUpload}
            disabled={!selectedFile || uploading}
            className="w-full py-2.5 rounded-[var(--radius-sm)] text-sm font-medium text-white disabled:opacity-50"
            style={{ background: 'var(--accent-burgundy)' }}
          >
            {uploading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 size={16} className="animate-spin" />
                Загрузка...
              </span>
            ) : (
              'Загрузить'
            )}
          </button>
        </motion.div>
      )}

      <div className="px-4 space-y-4">
        {photos.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📸</div>
            <p className="text-[var(--text-muted)]">Пока нет фотографий</p>
            <p className="text-xs text-[var(--text-muted)] mt-2">Нажми + чтобы добавить первую</p>
          </div>
        ) : (
          photos.map((photo, i) => (
            <motion.div
              key={photo.id}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="rounded-[var(--radius-lg)] overflow-hidden relative"
              style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}
            >
              <button
                onClick={() => handleDelete(photo.id)}
                className="absolute top-3 right-3 p-2 rounded-full z-10"
                style={{ background: 'rgba(0, 0, 0, 0.6)' }}
              >
                <Trash2 size={16} color="#ef4444" />
              </button>
              <img
                src={photo.url}
                alt={photo.caption}
                className="w-full h-64 object-cover"
              />
              <div className="p-4">
                <p className="text-sm text-[var(--text-primary)] mb-1">{photo.caption}</p>
                <p className="text-[11px] text-[var(--text-muted)]">{photo.date}</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
