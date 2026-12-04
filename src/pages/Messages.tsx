import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot } from 'firebase/firestore';
import { Send } from 'lucide-react';
import { getTelegramUser } from '@/lib/auth';

interface Message {
  id: string;
  text: string;
  author: string;
  createdAt: Date;
}

export const Messages = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const currentUser = getTelegramUser();

  // Загружаем сообщения из базы в реальном времени
  useEffect(() => {
    const q = query(collection(db, 'messages'), orderBy('createdAt', 'asc'));
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const messagesData: Message[] = snapshot.docs.map(doc => {
        const data = doc.data();
        return {
          id: doc.id,
          text: data.text,
          author: data.author || 'me',
          createdAt: data.createdAt?.toDate() || new Date(),
        };
      });
      setMessages(messagesData);
    });

    return () => unsubscribe();
  }, []);

  // Прокрутка вниз при новом сообщении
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
        createdAt: new Date(),
      });

      setText('');
    } catch (error) {
      console.error('Error sending message:', error);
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

  return (
    <div className="flex flex-col h-screen">
      {/* Заголовок */}
      <div className="px-6 pt-10 pb-4 flex-shrink-0">
        <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Письма
        </h1>
        <p className="text-xs text-[var(--text-secondary)] mt-1">Наш личный мессенджер</p>
      </div>

      {/* Сообщения */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {messages.length === 0 ? (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-6xl mb-4">💌</div>
              <p className="text-[var(--text-muted)]">Пока нет сообщений</p>
              <p className="text-xs text-[var(--text-muted)] mt-2">Напиши первое!</p>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {messages.map((message) => {
                const me = isMe(message.author);
                return (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.2 }}
                    className={`flex ${me ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                        me
                          ? 'rounded-br-sm'
                          : 'rounded-bl-sm'
                      }`}
                      style={{
                        background: me
                          ? 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)'
                          : 'var(--bg-card)',
                        border: me ? 'none' : '1px solid var(--border-subtle)',
                      }}
                    >
                      <p className="text-sm text-white whitespace-pre-wrap break-words" style={{ color: me ? 'white' : 'var(--text-primary)' }}>
                        {message.text}
                      </p>
                      <p className={`text-[10px] mt-1 ${me ? 'text-white/60' : 'text-[var(--text-muted)]'}`}>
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
      <div className="flex-shrink-0 px-4 pb-6 pt-2" style={{ background: 'var(--bg-main)' }}>
        <div className="flex items-end gap-2 rounded-[var(--radius-lg)] p-2" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-soft)' }}>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Напиши что-нибудь..."
            rows={1}
            className="flex-1 px-3 py-2 rounded-[var(--radius-sm)] text-sm resize-none max-h-32"
            style={{ background: 'var(--bg-elevated)', border: '1px solid var(--border-subtle)', color: 'var(--text-primary)' }}
          />
          <button
            onClick={handleSend}
            disabled={!text.trim() || sending}
            className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}
          >
            <Send size={18} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};
