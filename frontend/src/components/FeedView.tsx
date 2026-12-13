import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Heart, BookOpen, Send, Award, MessageCircle, Search, Users } from 'lucide-react';
import type { Book } from '../types';

interface PostItem {
  id: number;
  user_name: string;
  user_role: string;
  book_id?: number | null;
  content: string;
  likes_count: number;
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

const POST_EMOJIS = ['❤️', '🔥', '😂', '😱', '👏', '📚'];

export const FeedView: React.FC<Props> = ({ books, currentUser, onOpenBook, onOpenProfile }) => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [ranking, setRanking] = useState<AuthorRank[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [selectedBookId, setSelectedBookId] = useState<string>('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'books'>('all');
  const [query, setQuery] = useState('');
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [commentsMap, setCommentsMap] = useState<Record<number, any[]>>({});
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [flying, setFlying] = useState<{ id: number; emoji: string; x: number; y: number }[]>([]);

  const loadData = async () => {
    const [pRes, rRes, gRes] = await Promise.all([
      axios.get('/api/posts'),
      axios.get('/api/authors/ranking'),
      axios.get('/api/groups').catch(() => ({ data: { groups: [] } })),
    ]);
    setPosts(pRes.data || []);
    setRanking(rRes.data || []);
    setGroups(gRes.data?.groups || []);
  };

  useEffect(() => {
    loadData();
  }, []);

  const spawnFly = (emoji: string, e?: React.MouseEvent) => {
    const id = Date.now() + Math.random();
    const x = e ? e.clientX : window.innerWidth / 2;
    const y = e ? e.clientY : window.innerHeight - 100;
    setFlying((prev) => [...prev.slice(-14), { id, emoji, x, y }]);
    setTimeout(() => setFlying((prev) => prev.filter((item) => item.id !== id)), 1100);
  };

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

  const handleLikePost = async (postId: number, e: React.MouseEvent) => {
    spawnFly('❤️', e);
    const res = await axios.post(`/api/posts/${postId}/like`);
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes_count: res.data.likes_count } : p)));
  };

  const toggleComments = async (postId: number) => {
    const next = !openComments[postId];
    setOpenComments((prev) => ({ ...prev, [postId]: next }));
    if (next) {
      const res = await axios.get(`/api/posts/${postId}/comments`);
      setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
    }
  };

  const submitComment = async (postId: number) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    await axios.post(`/api/posts/${postId}/comments`, {
      user_name: currentUser?.username || 'Читатель',
      text,
    });
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    const res = await axios.get(`/api/posts/${postId}/comments`);
    setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
  };

  const q = query.trim().toLowerCase();
  const visiblePosts = posts.filter((p) => {
    if (feedFilter === 'books' && !p.book_id) return false;
    if (!q) return true;
    return p.content.toLowerCase().includes(q) || p.user_name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      {flying.map((f) => (
        <span
          key={f.id}
          className="fixed text-2xl pointer-events-none z-50 animate-bounce"
          style={{ left: f.x - 12, top: f.y - 36 }}
        >
          {f.emoji}
        </span>
      ))}

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск по постам, авторам и цитатам..."
          className="flex-1 bg-transparent text-sm focus:outline-none"
        />
      </div>

      {books.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-sm uppercase tracking-wider opacity-75">🔥 Популярные книги на полке</h3>
            <span className="text-xs opacity-60">{books.length} кн.</span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
            {books.slice(0, 6).map((b) => (
              <div
                key={b.id}
                onClick={() => onOpenBook(b)}
                className="rounded-xl border overflow-hidden cursor-pointer hover:-translate-y-1 transition"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
              >
                <div
                  style={{ background: `linear-gradient(155deg, ${b.color || '#e67700'} 0%, #0f172a 90%)` }}
                  className="h-28 p-2.5 flex flex-col justify-between text-white relative"
                >
                  {b.cover_url && <img src={b.cover_url} alt={b.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
                  <span className="relative z-10 text-[10px] px-1.5 py-0.5 rounded bg-black/55 self-start truncate max-w-full">
                    {b.genre.split(',')[0]}
                  </span>
                  <div className="relative z-10 text-xs font-bold line-clamp-2 leading-tight">{b.title}</div>
                </div>
                <div className="p-2 text-[11px] opacity-75 truncate">{b.author}</div>
              </div>
            ))}
          </div>
        </div>
      )}

<div key={g.id} className="p-2.5 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                    <div className="font-bold">{g.name}</div>
                    <div className="opacity-70">{g.description}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
