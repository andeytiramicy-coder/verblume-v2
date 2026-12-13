import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Heart, BookOpen, Send, MessageCircle, Search } from 'lucide-react';
import type { Book } from '../types';
import { FeedSidebar, AuthorRank } from './FeedSidebar';

interface PostItem {
  id: number;
  user_name: string;
  user_role: string;
  book_id?: number | null;
  content: string;
  likes_count: number;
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
  const [selectedBookId, setSelectedBookId] = useState('');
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
    const res = await axios.post('/api/posts/' + postId + '/like');
    setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes_count: res.data.likes_count } : p)));
  };

  const toggleComments = async (postId: number) => {
    const next = !openComments[postId];
    setOpenComments((prev) => ({ ...prev, [postId]: next }));
    if (next) {
      const res = await axios.get('/api/posts/' + postId + '/comments');
      setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
    }
  };

  const submitComment = async (postId: number) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    await axios.post('/api/posts/' + postId + '/comments', { user_name: currentUser?.username || 'Читатель', text });
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    const res = await axios.get('/api/posts/' + postId + '/comments');
    setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
  };

  const q = query.trim().toLowerCase();
  const visiblePosts = posts.filter(
    (p) => (feedFilter !== 'books' || Boolean(p.book_id)) && (!q || p.content.toLowerCase().includes(q) || p.user_name.toLowerCase().includes(q))
  );

return (
    <div className="space-y-6">
      {flying.map((f) => (
        <span key={f.id} className="fixed text-2xl pointer-events-none z-50 animate-bounce" style={{ left: f.x - 12, top: f.y - 36 }}>
          {f.emoji}
        </span>
      ))}

      <div className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск по постам, авторам и цитатам..." className="flex-1 bg-transparent text-sm focus:outline-none" />
      </div>

      {books.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {books.slice(0, 6).map((b) => (
            <div key={b.id} onClick={() => onOpenBook(b)} className="rounded-xl border overflow-hidden cursor-pointer hover:-translate-y-1 transition" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div style={{ background: 'linear-gradient(155deg, ' + (b.color || '#e67700') + ' 0%, #0f172a 90%)' }} className="h-28 p-2.5 flex flex-col justify-between text-white relative">
                {b.cover_url && <img src={b.cover_url} alt={b.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
                <span className="relative z-10 text-[10px] px-1.5 py-0.5 rounded bg-black/55 self-start truncate max-w-full">{b.genre.split(',')[0]}</span>
                <div className="relative z-10 text-xs font-bold line-clamp-2 leading-tight">{b.title}</div>
              </div>
              <div className="p-2 text-[11px] opacity-75 truncate">{b.author}</div>
            </div>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          <form onSubmit={handlePublish} className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h2 className="text-base font-bold" style={{ color: 'var(--accent)' }}>Поделиться мыслью или анонсом</h2>
            <textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Напишите пост или цитату..." className="w-full border rounded-xl p-3 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <div className="flex flex-wrap justify-between items-center gap-3">
              <select value={selectedBookId} onChange={(e) => setSelectedBookId(e.target.value)} className="border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                <option value="">Без привязки к книге</option>
                {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
              </select>
              <button type="submit" className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                <Send className="w-4 h-4" /> Опубликовать
              </button>
            </div>
          </form>

          <div className="flex gap-2">
            {([['all', 'Вся лента'], ['books', 'С книгами']] as const).map(([id, lbl]) => (
              <button key={id} type="button" onClick={() => setFeedFilter(id)} className="px-4 py-1.5 rounded-full border text-xs font-bold transition" style={feedFilter === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                {lbl}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {visiblePosts.map((p) => {
              const attachedBook = books.find((b) => b.id === p.book_id);
              const postComments = commentsMap[p.id] || [];
              return (
                <div key={p.id} className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                  <button type="button" onClick={() => onOpenProfile(p.user_name)} className="flex items-center gap-2.5 text-left">
                    <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
                      {p.user_name[0]?.toUpperCase()}
                    </div>
                    <div>
                      <div className="font-semibold text-sm">{p.user_name}</div>
                      <div className="text-[11px] opacity-70">{p.user_role}</div>
                    </div>
                  </button>

                  <p className="text-sm leading-relaxed whitespace-pre-line">{p.content}</p>

                  {attachedBook && (
                    <div onClick={() => onOpenBook(attachedBook)} className="border rounded-xl p-3 flex items-center justify-between cursor-pointer" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                      <div className="flex items-center gap-2.5">
                        <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                        <div>
                          <div className="text-xs font-bold">{attachedBook.title}</div>
                          <div className="text-[11px] opacity-70">{attachedBook.genre}</div>
                        </div>
                      </div>
                      <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>Читать →</span>
                    </div>
                  )}

                  <div className="pt-2 border-t flex items-center gap-4" style={{ borderColor: 'var(--border-color)' }}>
                    <button type="button" onClick={(e) => handleLikePost(p.id, e)} className="flex items-center gap-1.5 text-xs opacity-85">
                      <Heart className="w-4 h-4 text-rose-500" /> <span>{p.likes_count || 0}</span>
                    </button>
                    <button type="button" onClick={() => toggleComments(p.id)} className="flex items-center gap-1.5 text-xs opacity-85">
                      <MessageCircle className="w-4 h-4 text-sky-400" /> <span>Комментарии</span>
                    </button>
                  </div>

                  {openComments[p.id] && (
                    <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-color)' }}>
                      {postComments.map((c: any) => (
                        <div key={c.id} className="p-2.5 rounded-xl border text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                          <div className="font-bold" style={{ color: 'var(--accent)' }}>{c.user_name}</div>
                          <div>{c.text}</div>
                          <div className="flex gap-1 pt-1">
                            {POST_EMOJIS.map((em) => (
                              <button key={em} type="button" onClick={(e) => spawnFly(em, e)} className="px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--border-color)' }}>
                                {em}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <div className="flex gap-2">
                        <input value={commentInputs[p.id] || ''} onChange={(e) => setCommentInputs((prev) => ({ ...prev, [p.id]: e.target.value }))} placeholder="Написать комментарий..." className="flex-1 border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
                        <button type="button" onClick={() => submitComment(p.id)} className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                          Отправить
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <FeedSidebar ranking={ranking} groups={groups} onOpenProfile={onOpenProfile} />
      </div>
    </div>
  );
};
