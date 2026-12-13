import React, { useState, useEffect } from 'react';
import { Send, Lock, MessageSquare, BookOpen, Users, UserCheck, Search, WifiOff } from 'lucide-react';
import type { Book, ChatMsg } from '../types';

interface Props {
  books: Book[];
  roomId: string;
  setRoomId: (id: string) => void;
  messages: ChatMsg[];
  chatInput: string;
  setChatInput: (v: string) => void;
  onSend: (e: React.FormEvent) => void;
}

const GENRE_ROOMS = [
  { id: 'genre_fantasy', title: 'Фэнтези и Магия', desc: 'Миры, драконы и академии' },
  { id: 'genre_scifi', title: 'ЛитРПГ и Фантастика', desc: 'Прокачка, космос и киберпанк' },
  { id: 'genre_postapoc', title: 'Постапокалипсис', desc: 'Зона, выживание и аномалии' },
];

export const ClubChat: React.FC<Props> = ({
  books,
  roomId,
  setRoomId,
  messages,
  chatInput,
  setChatInput,
  onSend,
}) => {
  const [tab, setTab] = useState<'all' | 'books' | 'genres' | 'dm'>('all');
  const [search, setSearch] = useState('');
  const [offlineQueue, setOfflineQueue] = useState<{ room: string; text: string }[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_offline_outbox') || '[]');
    } catch {
      return [];
    }
  });
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const onOn = () => setIsOnline(true);
    const onOff = () => setIsOnline(false);
    window.addEventListener('online', onOn);
    window.addEventListener('offline', onOff);
    return () => {
      window.removeEventListener('online', onOn);
      window.removeEventListener('offline', onOff);
    };
  }, []);

  const currentUser = (() => {
    try {
      return JSON.parse(localStorage.getItem('vb_user') || 'null')?.username || 'Гость';
    } catch {
      return 'Гость';
    }
  })();

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    if (!navigator.onLine) {
      const next = [...offlineQueue, { room: roomId, text: chatInput.trim() }];
      setOfflineQueue(next);
      localStorage.setItem('vb_offline_outbox', JSON.stringify(next));
      setChatInput('');
      return;
    }
    onSend(e);
  };

  const q = search.trim().toLowerCase();
  const authors = Array.from(new Set(books.map((b) => b.author))).filter((a) => !q || a.toLowerCase().includes(q));
  const filteredBooks = books.filter((b) => !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q));
  const filteredGenres = GENRE_ROOMS.filter((g) => !q || g.title.toLowerCase().includes(q));

  const getRoomTitle = (id: string) => {
    if (id === 'general') return 'Общий зал Verblume';
    const g = GENRE_ROOMS.find((x) => x.id === id);
    if (g) return `Сообщество: ${g.title}`;
    if (id.startsWith('dm_')) return `Личный диалог: ${id.slice(3)}`;
    const m = id.match(/^book_(\d+)_(news|chat)$/);
    if (m) {
      const bk = books.find((b) => b.id === Number(m[1]));
      return `${bk ? bk.title : 'Книга'} • ${m[2] === 'news' ? 'Анонсы автора' : 'Общий чат'}`;
    }
    return `Комната #${id}`;
  };

return (
    <div className="grid grid-cols-1 md:grid-cols-12 gap-0 rounded-2xl border overflow-hidden h-[620px] shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="md:col-span-4 border-r flex flex-col min-h-0" style={{ borderColor: 'var(--border-color)' }}>
        <div className="p-3 border-b space-y-2.5" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <Search className="w-3.5 h-3.5 opacity-60" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск чатов и книг..."
              className="flex-1 bg-transparent text-xs focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-4 text-xs font-bold">
            {([['all', 'Все'], ['books', 'Книги'], ['genres', 'Жанры'], ['dm', 'Личные']] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className="py-1.5 border-b-2 transition"
                style={tab === id ? { borderColor: 'var(--accent)', color: 'var(--accent)' } : { borderColor: 'transparent', opacity: 0.65 }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-2">
          {(tab === 'all' || tab === 'books') && filteredBooks.map((b) => (
            <div key={b.id} className="space-y-1">
              <div className="px-2.5 pt-1.5 text-[11px] font-bold uppercase tracking-wider opacity-65 flex items-center gap-1.5">
                <BookOpen className="w-3 h-3" style={{ color: 'var(--accent)' }} /> {b.title}
              </div>
              {([['news', 'Анонсы автора', true], ['chat', 'Общий чат читателей', false]] as const).map(([suffix, label, locked]) => {
                const rKey = `book_${b.id}_${suffix}`;
                const active = roomId === rKey;
                return (
                  <button
                    key={rKey}
                    type="button"
                    onClick={() => setRoomId(rKey)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition"
                    style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}
                  >
                    <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shrink-0" style={{ backgroundColor: b.color || '#d97706' }}>
                      {b.title.charAt(0)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold truncate flex items-center gap-1">
                        <span>{label}</span>
                        {locked && <Lock className="w-3 h-3 shrink-0" />}
                      </div>
                      <div className="text-[11px] opacity-75 truncate">{b.author}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          ))}

          {(tab === 'all' || tab === 'genres') && filteredGenres.length > 0 && (
            <div className="space-y-1">
              <div className="px-2.5 pt-2 text-[11px] font-bold uppercase tracking-wider opacity-65 flex items-center gap-1.5">
                <Users className="w-3 h-3" style={{ color: 'var(--accent)' }} /> Жанровые сообщества
              </div>
              {filteredGenres.map((g) => {
                const active = roomId === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => setRoomId(g.id)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition"
                    style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}
                  >
                    <span className="w-8 h-8 rounded-full bg-emerald-700 flex items-center justify-center font-bold text-white shrink-0">
                      {g.title.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{g.title}</div>
                      <div className="text-[11px] opacity-75 truncate">{g.desc}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {(tab === 'all' || tab === 'dm') && authors.length > 0 && (
            <div className="space-y-1">
              <div className="px-2.5 pt-2 text-[11px] font-bold uppercase tracking-wider opacity-65 flex items-center gap-1.5">
                <UserCheck className="w-3 h-3" style={{ color: 'var(--accent)' }} /> Личные сообщения
              </div>
              {authors.map((a) => {
                const dmKey = `dm_${a}`;
                const active = roomId === dmKey;
                return (
                  <button
                    key={dmKey}
                    type="button"
                    onClick={() => setRoomId(dmKey)}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left text-xs transition"
                    style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}
                  >
                    <span className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-white shrink-0" style={{ backgroundColor: 'var(--accent)' }}>
                      {a.charAt(0)}
                    </span>
                    <div className="min-w-0">
                      <div className="font-semibold truncate">{a}</div>
                      <div className="text-[11px] opacity-75">Прямой диалог</div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div className="md:col-span-8 flex flex-col min-h-0">
        <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2.5">
            <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <div>
              <div className="font-bold text-sm">{getRoomTitle(roomId)}</div>
              <div className="text-[11px] opacity-70">WebSocket в реальном времени</div>
            </div>
          </div>
          {!isOnline && (
            <span className="flex items-center gap-1 text-xs px-2.5 py-1 rounded-full bg-amber-600/20 text-amber-400 font-semibold">
              <WifiOff className="w-3.5 h-3.5" /> Офлайн-очередь ({offlineQueue.length})
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5" style={{ backgroundColor: 'var(--bg-main)' }}>
          {messages.map((m, i) => {
            const isOwn = m.sender === currentUser;
            return (
              <div key={i} className={`flex flex-col max-w-[80%] ${isOwn ? 'ml-auto items-end' : 'items-start'}`}>
                <div
                  className="px-3.5 py-2 rounded-2xl text-sm shadow"
                  style={isOwn ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}
                >
                  {!isOwn && <div className="text-xs font-bold mb-0.5" style={{ color: 'var(--accent)' }}>{m.sender}</div>}
                  <div>{m.text}</div>
                </div>
              </div>
            );
          })}
          {offlineQueue.filter((x) => x.room === roomId).map((qItem, idx) => (
            <div key={`q_${idx}`} className="ml-auto max-w-[80%] px-3.5 py-2 rounded-2xl text-xs opacity-75 border border-dashed" style={{ borderColor: 'var(--accent)' }}>
              В очереди (офлайн): {qItem.text}
            </div>
          ))}
        </div>

        <form onSubmit={handleFormSubmit} className="p-3 border-t flex gap-2" style={{ borderColor: 'var(--border-color)' }}>
          <input
            value={chatInput}
            onChange={(e) => setChatInput(e.target.value)}
            placeholder="Написать сообщение..."
            className="flex-1 border rounded-full px-4 py-2 text-sm"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          />
          <button
            type="submit"
            className="w-10 h-10 rounded-full flex items-center justify-center shrink-0"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
