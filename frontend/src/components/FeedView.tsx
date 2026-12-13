import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Send, Search } from 'lucide-react';
import type { Book } from '../types';
import { FeedPostCard, type PostItem } from './FeedPostCard';
import { FeedBookShelves } from './FeedBookShelves';
import { RightDrawerSidebar } from './RightDrawerSidebar';

interface Props {
  books: Book[];
  currentUser?: { username: string; role: string } | null;
  onOpenBook: (book: Book) => void;
  onOpenProfile: (username: string) => void;
  onOpenChat?: (roomId: string) => void;
}

export const FeedView: React.FC<Props> = ({ books, currentUser, onOpenBook, onOpenProfile, onOpenChat }) => {
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [content, setContent] = useState('');
  const [selectedBookId, setSelectedBookId] = useState('');
  const [feedFilter, setFeedFilter] = useState<'all' | 'books'>('all');
  const [query, setQuery] = useState('');
  const [openComments, setOpenComments] = useState<Record<number, boolean>>({});
  const [commentsMap, setCommentsMap] = useState<Record<number, any[]>>({});
  const [commentInputs, setCommentInputs] = useState<Record<number, string>>({});
  const [flying, setFlying] = useState<{ id: number; emoji: string; x: number; y: number }[]>([]);

  const loadData = async () => {
    axios.get('/api/posts')
      .then((r) => setPosts(Array.isArray(r.data) ? r.data : []))
      .catch(() => setPosts([]));
  };

  useEffect(() => { loadData(); }, []);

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
    await axios.post('/api/posts', { user_name: currentUser?.username || 'Читатель', user_role: currentUser?.role === 'author' ? 'Автор' : 'Читатель', book_id: selectedBookId ? Number(selectedBookId) : null, content: content.trim() }).catch(() => {});
    setContent(''); setSelectedBookId('');
    loadData();
  };

  const handleLikePost = async (postId: number, e: React.MouseEvent) => {
    spawnFly('❤️', e);
    const res = await axios.post('/api/posts/' + postId + '/like').catch(() => null);
    if (res?.data) setPosts((prev) => prev.map((p) => (p.id === postId ? { ...p, likes_count: res.data.likes_count } : p)));
  };

  const toggleComments = async (postId: number) => {
    const next = !openComments[postId];
    setOpenComments((prev) => ({ ...prev, [postId]: next }));
    if (next) {
      const res = await axios.get('/api/posts/' + postId + '/comments').catch(() => ({ data: { comments: [] } }));
      setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
    }
  };

  const submitComment = async (postId: number) => {
    const text = (commentInputs[postId] || '').trim();
    if (!text) return;
    await axios.post('/api/posts/' + postId + '/comments', { user_name: currentUser?.username || 'Читатель', text }).catch(() => {});
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
    const res = await axios.get('/api/posts/' + postId + '/comments').catch(() => ({ data: { comments: [] } }));
    setCommentsMap((prev) => ({ ...prev, [postId]: res.data?.comments || [] }));
  };

  const q = query.trim().toLowerCase();
  const visiblePosts = posts.filter((p) => (feedFilter !== 'books' || Boolean(p.book_id)) && (!q || p.content.toLowerCase().includes(q) || p.user_name.toLowerCase().includes(q)));

  return (
    <div className="flex gap-5 items-start">
      <div className="flex-1 min-w-0 space-y-6">
        {flying.map((f) => <span key={f.id} className="fixed text-2xl pointer-events-none z-50 animate-bounce" style={{ left: f.x - 12, top: f.y - 36 }}>{f.emoji}</span>)}
        <div data-tour="feed-filters" className="flex items-center gap-2.5 px-4 py-2.5 rounded-2xl border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Поиск книг по названию, жанру, автору или цитатам..." className="flex-1 bg-transparent text-sm focus:outline-none" />
        </div>

        <div data-tour="feed-shelves">
          <FeedBookShelves books={books} searchQuery={query} onOpenBook={onOpenBook} />
        </div>

        <div className="space-y-4 pt-2">
          <form onSubmit={handlePublish} className="rounded-2xl border p-4 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h2 className="text-sm font-bold" style={{ color: 'var(--accent)' }}>Поделиться мыслью или анонсом</h2>
            <textarea rows={2} value={content} onChange={(e) => setContent(e.target.value)} placeholder="Напишите пост или цитату..." className="w-full border rounded-xl p-3 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <div className="flex flex-wrap justify-between items-center gap-2">
              <select value={selectedBookId} onChange={(e) => setSelectedBookId(e.target.value)} className="border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                <option value="">Без привязки к книге</option>
                {books.map((b) => <option key={b.id} value={b.id}>{b.title}</option>)}
              </select>
              <button type="submit" className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Send className="w-3.5 h-3.5" /> Опубликовать</button>
            </div>
          </form>
          <div className="flex gap-2">
            {([['all', 'Вся лента'], ['books', 'С книгами']] as const).map(([id, lbl]) => (
              <button key={id} type="button" onClick={() => setFeedFilter(id)} className="px-3.5 py-1 rounded-full border text-xs font-bold" style={feedFilter === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>{lbl}</button>
            ))}
          </div>
          {visiblePosts.map((p) => (
            <FeedPostCard key={p.id} post={p} attachedBook={books.find((b) => b.id === p.book_id)} commentsOpen={Boolean(openComments[p.id])} comments={commentsMap[p.id] || []} commentInput={commentInputs[p.id] || ''} onCommentInput={(val) => setCommentInputs((prev) => ({ ...prev, [p.id]: val }))} onSubmitComment={() => submitComment(p.id)} onToggleComments={() => toggleComments(p.id)} onLike={(e) => handleLikePost(p.id, e)} onSpawnEmoji={spawnFly} onOpenBook={onOpenBook} onOpenProfile={onOpenProfile} />
          ))}
        </div>
      </div>
      <RightDrawerSidebar books={books} onOpenChat={(r) => onOpenChat?.(r)} />
    </div>
  );
};
