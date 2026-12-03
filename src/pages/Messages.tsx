import { motion } from 'framer-motion';
import { useState } from 'react';
import { mockMessages } from '@/data/mock';
import { Send, Feather } from 'lucide-react';
import { Message } from '@/types';

export const Messages = () => {
  const [messages, setMessages] = useState<Message[]>(mockMessages);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    setMessages([{ id: String(Date.now()), content: input, date: new Date().toISOString(), author: 'me', read: false }, ...messages]);
    setInput('');
  };

  return (
    <div className="flex flex-col h-full relative">
      <div className="px-6 pt-10 pb-4">
        <div className="flex items-center gap-2 mb-1">
          <Feather size={16} className="text-[var(--accent-rose)]" />
          <span className="text-[11px] uppercase tracking-[0.3em] text-[var(--accent-rose)]">Послания</span>
        </div>
        <h1 className="serif text-3xl font-light" style={{ background: 'linear-gradient(135deg, #f5f0eb 0%, #c9a0a0 100%)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>Письма друг другу</h1>
      </div>

      <div className="flex-1 px-4 space-y-3 overflow-y-auto">
        {messages.map((msg, i) => {
          const isMe = msg.author === 'me';
          return (
            <motion.div key={msg.id} initial={{ opacity: 0, x: isMe ? 20 : -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
              <div className="max-w-[85%] rounded-[var(--radius-lg)] p-4" style={{ background: isMe ? 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' : 'var(--bg-card)', border: isMe ? 'none' : '1px solid var(--border-subtle)' }}>
                <p className="serif text-base leading-relaxed" style={{ color: isMe ? '#f5f0eb' : 'var(--text-primary)' }}>{msg.content}</p>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="px-4 pt-3 pb-2 border-t border-[var(--border-subtle)]">
        <div className="flex items-center gap-2 rounded-[var(--radius-lg)] p-2 pl-4" style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)' }}>
          <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleSend()} placeholder="Напиши письмо..." className="flex-1 py-2 text-sm placeholder:text-[var(--text-muted)]" />
          <button onClick={handleSend} disabled={!input.trim()} className="w-10 h-10 rounded-full flex items-center justify-center disabled:opacity-40" style={{ background: 'linear-gradient(135deg, var(--accent-burgundy) 0%, var(--accent-burgundy-deep) 100%)' }}>
            <Send size={16} color="white" />
          </button>
        </div>
      </div>
    </div>
  );
};
