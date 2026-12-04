import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Pin, X, Trash2 } from 'lucide-react';
import { Note } from '@/types';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from 'firebase/firestore';

export const Notes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'notes'), orderBy('createdAt', 'desc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notesData: Note[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          title: data.title,
          content: data.content,
          date: data.createdAt?.toDate().toISOString().split('T')[0] || new Date().toISOString().split('T')[0],
          author: data.author || 'me',
          pinned: data.pinned || false,
        };
      });
      setNotes(notesData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleAdd = async () => {
    if (!title.trim() || !content.trim()) return;

    try {
      await addDoc(collection(db, 'notes'), {
        title,
        content,
        author: 'me',
        pinned: false,
        createdAt: new Date(),
      });

      setTitle('');
      setContent('');
      setShowForm(false);
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Ошибка сохранения: ' + (error as Error).message);
    }
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm('Удалить заметку?')) return;
    
    try {
      await deleteDoc(doc(db, 'notes', noteId));
    } catch (error) {
      console.error('Error deleting note:', error);
      alert('Ошибка удаления');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-[var(--text-secondary)]">Загрузка...</p>
      </div>
    );
  }

  return (
    <div className="relative">
      <div className="px-6 pt-10 pb-4 flex items-center justify-between">
        <div>
          <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Заметки</h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">Наши общие мысли</p>
        </div>
        <button onClick={() => setShowForm(true)} className="w-11 h-11 rounded-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}>
          <Plus size={20} color="white" />
        </button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mx-6 mb-4 rounded-[var(--radius-lg)] p-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-soft)' }}>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium">Новая заметка</span>
            <button onClick={() => setShowForm(false)}><X size={18} className="text-[var(--text-muted)]" /></button>
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заголовок" className="w-full px-3 py-2.5 mb-2 rounded-[var(--radius-sm)] text-sm font-medium" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Содержание..." rows={4} className="w-full px-3 py-2.5 mb-3 rounded-[var(--radius-sm)] text-sm resize-none" style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)' }} />
          <button onClick={handleAdd} className="w-full py-2.5 rounded-[var(--radius-sm)] text-sm font-medium text-white" style={{ background: 'var(--accent-burgundy)' }}>Сохранить</button>
        </motion.div>
      )}

      <div className="px-4 space-y-3">
        {notes.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-[var(--text-muted)]">Пока нет заметок</p>
            <p className="text-xs text-[var(--text-muted)] mt-2">Нажми + чтобы добавить первую</p>
          </div>
        ) : (
          notes.map((note, i) => (
            <motion.div key={note.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-[var(--radius-lg)] p-5 relative" style={{ background: note.pinned ? 'linear-gradient(145deg, rgba(139, 38, 53, 0.12) 0%, rgba(28, 28, 32, 0.8) 100%)' : 'var(--bg-card)', border: note.pinned ? '1px solid rgba(139, 38, 53, 0.25)' : '1px solid var(--border-subtle)' }}>
              {note.pinned && <div className="absolute top-4 right-12"><Pin size={14} fill="var(--accent-rose)" color="var(--accent-rose)" /></div>}
              <button
                onClick={() => handleDelete(note.id)}
                className="absolute top-4 right-4 p-1.5 rounded-full"
                style={{ background: 'rgba(239, 68, 68, 0.1)' }}
              >
                <Trash2 size={14} color="#ef4444" />
              </button>
              <h3 className="serif text-xl font-light mb-2 pr-6 text-[var(--text-primary)]">{note.title}</h3>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed whitespace-pre-wrap">{note.content}</p>
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-[var(--border-subtle)]">
                <span className="text-[11px] text-[var(--text-muted)]">{note.date}</span>
                <span className="text-[11px] font-medium px-2.5 py-1 rounded-full" style={{ background: note.author === 'me' ? 'rgba(201, 160, 160, 0.15)' : 'rgba(139, 38, 53, 0.2)', color: note.author === 'me' ? 'var(--accent-rose)' : 'var(--accent-rose-soft)' }}>
                  {note.author === 'me' ? 'я' : 'ты'}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
};
