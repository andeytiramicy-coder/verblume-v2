import React, { useState, useEffect } from 'react';
import axios from 'axios';
import type { Book } from '../types';
import { BookShowcaseGrid } from './BookShowcaseGrid';

interface Props {
  books: Book[];
  username: string;
  onOpenBook: (b: Book) => void;
  onOpenProfile: (author: string) => void;
  onOpenChat: (roomId: string) => void;
}

const GENRE_CARDS = [
  { id: 'genre_fantasy', title: 'Фэнтези и Магия', desc: 'Миры, драконы и академии' },
  { id: 'genre_scifi', title: 'ЛитРПГ и Фантастика', desc: 'Прокачка, космос и киберпанк' },
  { id: 'genre_postapoc', title: 'Постапокалипсис', desc: 'Зона, выживание и аномалии' },
];

export const LibraryHubView: React.FC<Props> = ({
  books, username, onOpenBook, onOpenProfile, onOpenChat,
}) => {
  const [subTab, setSubTab] = useState<'notif' | 'shelf' | 'authors' | 'genres'>('notif');
  const [notifs, setNotifs] = useState<{ id: number; text: string; is_read?: boolean }[]>([]);

  useEffect(() => {
    axios.get('/api/notifications', { params: { user: username } })
      .then((r) => setNotifs(Array.isArray(r.data) ? r.data : r.data?.notifications || []))
      .catch(() => setNotifs([]));
  }, [username]);

  const markAllRead = async () => {
    await axios.post('/api/notifications/read', { user: username }).catch(() => {});
    setNotifs([]);
  };

  const authors = Array.from(new Set(books.map((b) => b.author)));
  const tabs: [typeof subTab, string][] = [
    ['notif', 'Уведомления'],
    ['shelf', 'Книги (Полка)'],
    ['authors', 'Авторы'],
    ['genres', 'Сообщества и жанры'],
  ];

  return (
    <div className="space-y-5">
      <div data-tour="library-tabs" className="flex flex-wrap gap-2">
        {tabs.map(([id, lbl]) => (
          <button key={id} type="button" onClick={() => setSubTab(id)} className="px-4 py-1.5 rounded-full text-xs font-bold transition border" style={subTab === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {lbl}
          </button>
        ))}
      </div>

      <div data-tour="library-content" className="space-y-5">
      {subTab === 'notif' && (
        <div className="rounded-2xl border p-6 space-y-4 min-h-[260px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold">Центр уведомлений</h2>
            <button type="button" onClick={markAllRead} className="px-3 py-1.5 rounded-xl border text-xs font-semibold hover:opacity-85" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              Прочитать все
            </button>
          </div>
          {notifs.length === 0 ? (
            <div className="text-xs opacity-65">У вас пока нет уведомлений.</div>
          ) : (
            <div className="space-y-2">
              {notifs.map((n) => (
                <div key={n.id} className="p-3 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{n.text}</div>
              ))}
            </div>
          )}
        </div>
      )}

      {subTab === 'shelf' && <BookShowcaseGrid books={books} onOpenBook={onOpenBook} onOpenProfile={onOpenProfile} />}

      {subTab === 'authors' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {authors.map((a) => (
            <div key={a} onClick={() => onOpenProfile(a)} className="rounded-2xl border p-4 cursor-pointer flex items-center justify-between" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div>
                <div className="font-bold text-sm">{a}</div>
                <div className="text-xs opacity-70">Книг: {books.filter((b) => b.author === a).length}</div>
              </div>
              <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>Профиль →</span>
            </div>
          ))}
        </div>
      )}

      {subTab === 'genres' && (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {GENRE_CARDS.map((g) => (
            <div key={g.id} onClick={() => onOpenChat(g.id)} className="rounded-2xl border p-5 cursor-pointer space-y-1.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="font-bold text-sm" style={{ color: 'var(--accent)' }}>{g.title}</div>
              <div className="text-xs opacity-75">{g.desc}</div>
            </div>
          ))}
        </div>
      )}
      </div>
    </div>
  );
};
