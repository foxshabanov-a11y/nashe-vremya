import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Send } from 'lucide-react';
import { getTelegramUser, getUserAvatar, getUserInitials, getUserName } from '@/lib/auth';

interface Message {
  id: string;
  text: string;
  author: string;
  authorName: string;
  authorAvatar: string;
  createdAt: Date;
}

export const Messages = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUser = getTelegramUser();

  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData: Message[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          text: data.text,
          author: data.author || 'me',
          authorName: data.authorName || '',
          authorAvatar: data.authorAvatar || '',
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      });
      setMessages(messagesData);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!text.trim() || sending) return;

    setSending(true);
    try {
      await addDoc(collection(db, 'messages'), {
        text: text.trim(),
        author: currentUser?.id ? String(currentUser.id) : 'me',
        authorName: getUserName(),
        authorAvatar: getUserAvatar() || '',
        createdAt: new Date(),
      });
      setText('');
    } catch (error) {
      console.error('Error:', error);
      alert('Ошибка отправки');
    } finally {
      setSending(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  };

  const isMe = (author: string) => {
    if (!currentUser?.id) return author === 'me';
    return author === String(currentUser.id);
  };

  const Avatar = ({ url, name, size = 28 }: { url?: string; name: string; size?: number }) => {
    if (url) {
      return (
        <img
          src={url}
          alt={name}
          style={{
            width: `${size}px`,
            height: `${size}px`,
            borderRadius: '50%',
            objectFit: 'cover',
            border: '2px solid rgba(201, 160, 160, 0.3)',
          }}
        />
      );
    }
    return (
      <div style={{
        width: `${size}px`,
        height: `${size}px`,
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #8b2635 0%, #c9a0a0 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        color: 'white',
        fontSize: `${size * 0.45}px`,
        fontWeight: 600,
        border: '2px solid rgba(201, 160, 160, 0.3)',
      }}>
        {name.charAt(0).toUpperCase()}
      </div>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#1a1a1f' }}>
      {/* Заголовок */}
      <div style={{ padding: '20px 16px 12px 16px', flexShrink: 0 }}>
        <h1 style={{ fontSize: '28px', fontWeight: 300, color: '#c9a0a0', margin: '0 0 4px 0', fontFamily: 'serif' }}>Письма</h1>
        <p style={{ fontSize: '12px', color: '#888', margin: 0 }}>Наш личный мессенджер</p>
      </div>

      {/* Сообщения */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '0 12px 12px 12px' }}>
        {messages.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '56px', marginBottom: '12px' }}>💌</div>
              <p style={{ color: '#888', fontSize: '14px', margin: 0 }}>Пока нет сообщений</p>
              <p style={{ color: '#666', fontSize: '12px', marginTop: '8px' }}>Напиши первое!</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <AnimatePresence>
              {messages.map((message) => {
                const me = isMe(message.author);
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    style={{
                      display: 'flex',
                      justifyContent: me ? 'flex-end' : 'flex-start',
                      alignItems: 'flex-end',
                      gap: '8px',
                    }}
                  >
                    {!me && (
                      <Avatar url={message.authorAvatar} name={message.authorName || 'Ты'} size={28} />
                    )}
                    <div style={{ maxWidth: '75%' }}>
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: '16px',
                          borderBottomRightRadius: me ? '4px' : '16px',
                          borderBottomLeftRadius: me ? '16px' : '4px',
                          background: me
                            ? 'linear-gradient(135deg, #8b2635 0%, #a03040 100%)'
                            : '#24242a',
                          border: me ? 'none' : '1px solid #333',
                        }}
                      >
                        <p style={{
                          fontSize: '14px',
                          color: me ? 'white' : '#eee',
                          margin: 0,
                          whiteSpace: 'pre-wrap',
                          wordBreak: 'break-word',
                          lineHeight: 1.4,
                        }}>
                          {message.text}
                        </p>
                      </div>
                      <p style={{
                        fontSize: '10px',
                        color: '#666',
                        margin: '4px 4px 0 0',
                        textAlign: me ? 'right' : 'left',
                      }}>
                        {formatTime(message.createdAt)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Поле ввода */}
      <div style={{ padding: '8px 12px 20px 12px', background: '#1a1a1f', borderTop: '1px solid #333', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', background: '#24242a', borderRadius: '12px', padding: '8px', border: '1px solid #333' }}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Напиши что-нибудь..."
            rows={1}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '8px',
              background: '#1a1a1f',
              border: '1px solid #333',
              color: 'white',
              fontSize: '14px',
              resize: 'none',
              maxHeight: '120px',
              outline: 'none',
              fontFamily: 'inherit',
            }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '20px',
              background: 'linear-gradient(135deg, #8b2635 0%, #a03040 100%)',
              border: 'none',
              color: 'white',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              opacity: (!text.trim() || sending) ? 0.5 : 1,
            }}
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
};
