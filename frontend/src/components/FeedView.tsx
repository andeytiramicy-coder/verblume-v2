import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Heart, BookOpen, Send, Award } from 'lucide-react';
import type { Book } from '../types';

interface PostItem {
  id: number;
  user_name: string;
  user_role: string;
  book_id?: number | null;
  content: string;
  likes_count: number;
  created_at?: string;
}

interface AuthorRank {
  author: string;
  books_count: number;
  likes: number;
  chars: number;
}

interface Props {
  books: Book[];
  currentUser?: { username: string; role: string } | null;
  onOpenBook: (book: Book) => void;
  onOpenProfile: (username: string) => void;
}

export const FeedView: React.FC<Props> = ({ books, currentUser, onOpenBook, onOpenProfile }) => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [ranking, setRanking] = useState<AuthorRank[]>([]);
  const [content, setContent] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('');

  const loadData = async () => {
    const [pRes, rRes] = await Promise.all([axios.get('/api/posts'), axios.get('/api/authors/ranking')]);
    setPosts(pRes.data || []);
    setRanking(rRes.data || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!content.trim()) return;
    await axios.post('/api/posts', {
      user_name: currentUser?.username || 'Читатель',
      user_role: currentUser?.role === 'author' ? 'Автор' : 'Читатель',
      book_id: selectedBookId ? Number(selectedBookId) : null,
      content: content.trim(),
    });
    setContent('');
    setSelectedBookId('');
    await loadData();
  };

  const handleLikePost = async (postId: number) => {
    const res = await axios.post(`/api/posts/${postId}/like`);
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes_count: res.data.likes_count } : p)));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 space-y-5">
        <form onSubmit={handlePublish} className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 space-y-3">
          <h2 className="text-base font-bold text-amber-400">✍️ Поделиться мыслью или анонсом</h2>
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Напишите пост, цитату или вопрос читателям..."
            className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 text-sm text-slate-100 focus:outline-none focus:border-amber-500"
          />
          <div className="flex flex-wrap justify-between items-center gap-3">
            <select
              value={selectedBookId}
              onChange={(e) => setSelectedBookId(e.target.value)}
              className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-300"
            >
              <option value="">Без привязки к книге</option>
              {books.map((b) => (
                <option key={b.id} value={b.id}>📚 {b.title}</option>
              ))}
            </select>
            <button type="submit" className="flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-sm font-semibold text-white">
              <Send className="w-4 h-4" /> Опубликовать
            </button>
          </div>
        </form>

        <div className="space-y-4">
          {posts.map((p) => {
            const attachedBook = books.find((b) => b.id === p.book_id);
            return (
              <div key={p.id} className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 space-y-3">
                <div className="flex justify-between items-center">
                  <button
                    type="button"
                    onClick={() => onOpenProfile(p.user_name)}
                    className="flex items-center gap-2.5 text-left group"
                  >
                    <div className="w-9 h-9 rounded-full bg-amber-600/20 border border-amber-500/40 flex items-center justify-center font-bold text-amber-400 text-sm">
                      {p.user_name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-slate-100 group-hover:text-amber-400">{p.user_name}</div>
                      <div className="text-[11px] text-slate-400">{p.user_role}</div>
                    </div>
                  </button>
                </div>

                <p className="text-sm text-slate-200 leading-relaxed whitespace-pre-line">{p.content}</p>

                {attachedBook && (
                  <div
                    onClick={() => onOpenBook(attachedBook)}
                    className="bg-slate-900/90 border border-slate-800 hover:border-amber-500 rounded-xl p-3 flex items-center justify-between cursor-pointer transition"
                  >
                    <div className="flex items-center gap-2.5">
                      <BookOpen className="w-4 h-4 text-amber-400" />
                      <div>
                        <div className="text-xs font-bold text-slate-100">{attachedBook.title}</div>
                        <div className="text-[11px] text-slate-400">{attachedBook.genre} • {attachedBook.author}</div>
                      </div>
                    </div>
                    <span className="text-xs text-amber-400 font-semibold">Читать →</span>
                  </div>
                )}

                <div className="pt-2 border-t border-slate-800/80 flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => handleLikePost(p.id)}
                    className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-rose-400 transition"
                  >
                    <Heart className="w-4 h-4" /> <span>{p.likes_count || 0}</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="space-y-4">
        <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-amber-400">
            <Award className="w-4 h-4" /> <span>Топ авторов Verblume</span>
          </div>
          <div className="space-y-2.5">
            {ranking.map((r, idx) => (
              <div
                key={r.author}
                onClick={() => onOpenProfile(r.author)}
                className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/80 hover:bg-slate-800 cursor-pointer transition"
              >
                <div className="flex items-center gap-2.5">
                  <span className="text-xs font-bold text-amber-500 w-4">#{idx + 1}</span>
                  <div>
                    <div className="text-xs font-semibold text-slate-100">{r.author}</div>
                    <div className="text-[11px] text-slate-400">Книг: {r.books_count} • {(r.chars || 0).toLocaleString()} зн.</div>
                  </div>
                </div>
                <span className="text-xs text-rose-400 font-semibold">❤️ {r.likes}</span>
              </div>
            ))}
          </div>
        </div>
      </aside>
    </div>
  );
};
