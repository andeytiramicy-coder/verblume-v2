import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Edit3, Trash2, Send } from 'lucide-react';
import type { Book } from '../types';

interface Props {
  mode: 'mybooks' | 'blog';
  books: Book[];
  username: string;
  onOpenBook: (b: Book) => void;
  onReloadBooks: () => void;
}

export const MoreManageBooks: React.FC<Props> = ({
  mode, books, username, onOpenBook, onReloadBooks,
}) => {
  const [blogText, setBlogText] = useState('');
  const [blogBookId, setBlogBookId] = useState('');
  const [myPosts, setMyPosts] = useState<{ id: number; content: string; likes_count: number }[]>([]);

  const loadMyPosts = () => {
    axios.get('/api/posts')
      .then((r) => setMyPosts((Array.isArray(r.data) ? r.data : []).filter((p: any) => p.user_name === username)))
      .catch(() => setMyPosts([]));
  };

  useEffect(() => { if (mode === 'blog') loadMyPosts(); }, [mode, username]);

  const handleDeleteBook = async (id: number) => {
    if (!window.confirm('Удалить эту книгу?')) return;
    await axios.delete('/api/books/' + id).catch(() => {});
    onReloadBooks();
  };

  const handlePublishWall = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!blogText.trim()) return;
    await axios.post('/api/posts', { user_name: username, user_role: 'Автор', book_id: blogBookId ? Number(blogBookId) : null, content: blogText.trim() });
    setBlogText('');
    loadMyPosts();
  };

  const savedIds: number[] = (() => {
    try { return JSON.parse(localStorage.getItem('vb_shelf_' + username) || '[]'); } catch { return []; }
  })();
  const shelfBooks = books.filter((b) => savedIds.includes(b.id));

  if (mode === 'mybooks') {
    return (
      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div>
          <h2 className="text-base font-bold flex items-center gap-2"><BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Мои книги, циклы и редактор глав</h2>
          <p className="text-xs opacity-65">Здесь можно открыть редактор глав или удалить книгу.</p>
        </div>
        <div className="space-y-2.5">
          {books.map((b) => (
            <div key={b.id} className="p-3.5 rounded-xl border flex flex-wrap items-center justify-between gap-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <div className="flex items-center gap-3">
                <span className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-white" style={{ backgroundColor: b.color || '#e67700' }}>{b.title[0]}</span>
                <div>
                  <div className="font-bold text-sm">{b.title}</div>
                  <div className="text-[11px] opacity-65">{b.genre} • {(b.chars_count || 0).toLocaleString('ru-RU')} зн.</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => onOpenBook(b)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                  <Edit3 className="w-3.5 h-3.5" /> Редактировать книгу и главы
                </button>
                <button type="button" onClick={() => handleDeleteBook(b.id)} className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center gap-1">
                  <Trash2 className="w-3.5 h-3.5" /> Удалить
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <form onSubmit={handlePublishWall} className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <h3 className="font-bold text-sm">Новая запись в блог</h3>
          <textarea rows={3} value={blogText} onChange={(e) => setBlogText(e.target.value)} placeholder="Напишите пост, анонс главы или мысль..." className="w-full border rounded-xl p-3 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
          <select value={blogBookId} onChange={(e) => setBlogBookId(e.target.value)} className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <option value="">Без привязки к книге</option>
            {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
          </select>
          <button type="submit" className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            <Send className="w-3.5 h-3.5" /> Опубликовать на стене
          </button>
        </form>
        <div className="rounded-2xl border p-5 space-y-2.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="flex justify-between text-xs font-bold"><span>Мои записи и отклик</span><span className="opacity-65">Записей: {myPosts.length}</span></div>
          {myPosts.length === 0 ? <div className="text-xs opacity-65">Вы ещё не опубликовали ни одной записи на своей стене.</div> : myPosts.map((p) => (
            <div key={p.id} className="p-2.5 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{p.content}</div>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border p-5 space-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="font-bold text-sm">Моя книжная полка ({shelfBooks.length})</div>
        {shelfBooks.length === 0 ? <div className="text-xs opacity-65">Пока пусто. Сохраняйте книги из раздела «Шортсы» и витрины!</div> : (
          <div className="flex flex-wrap gap-2">{shelfBooks.map((b) => <button key={b.id} type="button" onClick={() => onOpenBook(b)} className="px-3 py-1.5 rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>{b.title}</button>)}</div>
        )}
      </div>
    </div>
  );
};
