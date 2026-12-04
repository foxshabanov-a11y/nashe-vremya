import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, X, Trash2, Pencil, Save, XCircle } from 'lucide-react';
import { Note } from '@/types';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc, updateDoc } from 'firebase/firestore';
import { getTelegramUser, getUserAvatar, getUserName } from '@/lib/auth';

export const Notes = () => {
  const [notes, setNotes] = useState<Note[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  
  // Редактирование
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  
  const currentUser = getTelegramUser();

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
          authorName: data.authorName || '',
          authorAvatar: data.authorAvatar || '',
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
        author: currentUser?.id ? String(currentUser.id) : 'me',
        authorName: getUserName(),
        authorAvatar: getUserAvatar() || '',
        pinned: false,
        createdAt: new Date(),
      });

      setTitle('');
      setContent('');
      setShowForm(false);
    } catch (error) {
      console.error('Error saving note:', error);
      alert('Ошибка сохранения');
    }
  };

  const handleDelete = async (noteId: string) => {
    if (!confirm('Удалить заметку?')) return;
    try {
      await deleteDoc(doc(db, 'notes', noteId));
    } catch (error) {
      console.error('Error:', error);
    }
  };

  const startEditing = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
    setEditContent('');
  };

  const saveEdit = async () => {
    if (!editingId || !editTitle.trim() || !editContent.trim()) return;
    
    try {
      await updateDoc(doc(db, 'notes', editingId), {
        title: editTitle.trim(),
        content: editContent.trim(),
      });
      cancelEditing();
    } catch (error) {
      console.error('Error updating note:', error);
      alert('Ошибка обновления');
    }
  };

  const Avatar = ({ url, name, size = 22 }: { url?: string; name: string; size?: number }) => {
    if (url) {
      return (
        <img src={url} alt={name} style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', objectFit: 'cover', border: '2px solid rgba(201, 160, 160, 0.3)' }} />
      );
    }
    return (
      <div style={{ width: `${size}px`, height: `${size}px`, borderRadius: '50%', background: 'linear-gradient(135deg, #8b2635 0%, #c9a0a0 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: `${size * 0.45}px`, fontWeight: 600, border: '2px solid rgba(201, 160, 160, 0.3)' }}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  };

  if (loading) {
    return <div style={{ padding: '40px', textAlign: 'center', color: '#888' }}>Загрузка...</div>;
  }

  return (
    <div style={{ padding: '20px 16px 100px 16px', minHeight: '100vh', background: '#1a1a1f' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: 0, fontFamily: 'serif' }}>Заметки</h1>
          <p style={{ fontSize: '12px', color: '#888', margin: '4px 0 0 0' }}>Наши общие мысли</p>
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
            <span style={{ color: '#c9a0a0', fontSize: '16px', fontWeight: 500 }}>Новая заметка</span>
            <button onClick={() => setShowForm(false)} style={{ background: 'none', border: 'none', color: '#888', fontSize: '20px', cursor: 'pointer', padding: '4px 8px' }}>✕</button>
          </div>
          <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Заголовок" style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', marginBottom: '10px' }} />
          <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Содержание..." rows={4} style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '14px', boxSizing: 'border-box', marginBottom: '12px', resize: 'none', fontFamily: 'inherit' }} />
          <button onClick={handleAdd} style={{ width: '100%', padding: '12px', borderRadius: '8px', background: '#8b2635', border: 'none', color: 'white', fontSize: '14px', fontWeight: 500, cursor: 'pointer' }}>Сохранить</button>
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {notes.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px' }}>
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
            <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет заметок</p>
            <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Нажми + чтобы добавить первую</p>
          </div>
        ) : (
          notes.map((note, i) => {
            const isEditing = editingId === note.id;
            return (
              <motion.div
                key={note.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
                style={{ background: '#24242a', borderRadius: '12px', padding: '14px', border: isEditing ? '1px solid #c9a0a0' : '1px solid #333', position: 'relative' }}
              >
                {/* Кнопки действий */}
                <div style={{ position: 'absolute', top: '10px', right: '10px', display: 'flex', gap: '6px' }}>
                  {!isEditing && (
                    <>
                      <button
                        onClick={() => startEditing(note)}
                        style={{ background: 'rgba(59, 130, 246, 0.1)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Pencil size={14} color="#3b82f6" />
                      </button>
                      <button
                        onClick={() => handleDelete(note.id)}
                        style={{ background: 'rgba(239, 68, 68, 0.1)', border: 'none', borderRadius: '8px', padding: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                      >
                        <Trash2 size={14} color="#ef4444" />
                      </button>
                    </>
                  )}
                </div>

                {isEditing ? (
                  // Режим редактирования
                  <div>
                    <input
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '15px', fontWeight: 500, boxSizing: 'border-box', marginBottom: '10px', paddingRight: '70px' }}
                    />
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      rows={4}
                      style={{ width: '100%', padding: '10px', borderRadius: '8px', background: '#1a1a1f', border: '1px solid #333', color: 'white', fontSize: '13px', boxSizing: 'border-box', marginBottom: '12px', resize: 'none', fontFamily: 'inherit' }}
                    />
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                      <button
                        onClick={saveEdit}
                        style={{ padding: '10px', borderRadius: '8px', background: '#3b82f6', border: 'none', color: 'white', fontSize: '13px', fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <Save size={14} /> Сохранить
                      </button>
                      <button
                        onClick={cancelEditing}
                        style={{ padding: '10px', borderRadius: '8px', background: 'transparent', border: '1px solid #333', color: '#888', fontSize: '13px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
                      >
                        <XCircle size={14} /> Отмена
                      </button>
                    </div>
                  </div>
                ) : (
                  // Обычный режим
                  <>
                    <h3 style={{ fontSize: '17px', fontWeight: 400, marginBottom: '8px', color: 'white', fontFamily: 'serif', paddingRight: '70px' }}>{note.title}</h3>
                    <p style={{ fontSize: '13px', color: '#aaa', lineHeight: 1.5, marginBottom: '12px', whiteSpace: 'pre-wrap' }}>{note.content}</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: '10px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                      <span style={{ fontSize: '11px', color: '#666' }}>{note.date}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', color: '#888' }}>{note.authorName || (note.author === 'me' ? 'Я' : 'Ты')}</span>
                        <Avatar url={note.authorAvatar} name={note.authorName || 'Я'} size={22} />
                      </div>
                    </div>
                  </>
                )}
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
};
