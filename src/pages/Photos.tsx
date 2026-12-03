import { motion } from 'framer-motion';
import { useState } from 'react';
import { mockPhotos } from '@/data/mock';
import { Plus, X, Heart } from 'lucide-react';
import { Photo } from '@/types';

export const Photos = () => {
  const [photos, setPhotos] = useState<Photo[]>(mockPhotos);
  const [selected, setSelected] = useState<Photo | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [url, setUrl] = useState('');
  const [caption, setCaption] = useState('');

  const handleAdd = () => {
    if (!url.trim()) return;
    setPhotos([{ id: String(Date.now()), url, caption: caption || undefined, date: new Date().toISOString().split('T')[0], author: 'me' }, ...photos]);
    setUrl(''); setCaption(''); setShowForm(false);
  };

  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Фотографии</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{photos.length} моментов вместе</p>
        </div>
        <button onClick={() => setShowForm(true)} className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}>
          <Plus size={20} color="white" />
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mx-6 mb-4 rounded-[var(--radius-lg)] p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-soft)' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Новое фото</span>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-[var(--text-muted)]" /></button>
          </div>
          <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Ссылка на фото" className="w-full px-3 py-2.5 mb-2 rounded-[var(--radius-sm)] text-sm" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }} />
          <input value={caption} onChange={(e) => setCaption(e.target.value)} placeholder="Подпись" className="w-full px-3 py-2.5 mb-3 rounded-[var(--radius-sm)] text-sm" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }} />
          <button onClick={handleAdd} className="w-full py-2.5 rounded-[var(--radius-sm)] text-sm font-medium text-white" style={{ background: 'var(--accent-burgundy)' }}>Добавить</button>
        </motion.div>
      )}

      <div className="px-4 grid grid-cols-2 gap-2.5">
        {photos.map((photo, i) => (
          <motion.div key={photo.id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} onClick={() => setSelected(photo)} className="relative aspect-square rounded-[var(--radius-md)] overflow-hidden cursor-pointer">
            <img src={photo.url} alt="" className="w-full h-full object-cover" />
            <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, transparent 50%, rgba(0,0,0,0.7) 100%)' }} />
            {photo.caption && <div className="absolute bottom-0 left-0 right-0 p-3"><p className="text-xs text-white/90 line-clamp-2">{photo.caption}</p></div>}
            <div className="absolute top-2 right-2"><Heart size={14} fill={photo.author === 'me' ? 'var(--accent-rose)' : 'transparent'} color="white" /></div>
          </motion.div>
        ))}
      </div>

      {selected && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-50 bg-black/95 flex flex-col" onClick={() => setSelected(null)}>
          <button className="absolute top-12 right-5 w-10 h-10 rounded-full flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={() => setSelected(null)}>
            <X size={20} color="white" />
          </button>
          <div className="flex-1 flex items-center justify-center p-4" onClick={(e) => e.stopPropagation()}>
            <img src={selected.url} alt="" className="max-w-full max-h-[70vh] rounded-[var(--radius-md)]" />
          </div>
          <div className="px-6 pb-10 pt-4 text-center" onClick={(e) => e.stopPropagation()}>
            {selected.caption && <p className="serif text-lg italic text-[var(--accent-rose-soft)] mb-2">«{selected.caption}»</p>}
          </div>
        </motion.div>
      )}
    </div>
  );
};
