import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Edit3, Check, UserPlus, UserCheck, Sparkles, BookOpen } from 'lucide-react';
import type { Book } from '../types';
import { ProfileBadges } from './ProfileBadges';

interface ProfileData {
  username: string;
  role: string;
  bio: string;
  followers_count: number;
  following_count: number;
  is_subscribed: boolean;
  total_likes: number;
  books: Book[];
  posts: { id: number; content: string; likes_count: number }[];
}

interface Props {
  targetUsername: string;
  currentUser: string;
  allBooks: Book[];
  onOpenBook: (book: Book) => void;
  onOpenProfile?: (username: string) => void;
}

const AVATARS = ['📚', '🦊', '🦉', '🐉', '✨', '🖋️', '🌙', '🔥'];
const BANNERS = ['from-amber-600 via-orange-700 to-slate-900', 'from-purple-700 via-indigo-800 to-slate-900', 'from-emerald-600 via-teal-800 to-slate-900'];
const GENRES = ['Фантастика', 'Фэнтези', 'ЛитРПГ', 'Постапокалипсис', 'Детектив', 'Мистика'];

export const ProfileView: React.FC<Props> = ({ targetUsername, currentUser, allBooks, onOpenBook }) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [avatar, setAvatar] = useState('📚');
  const [bannerIdx, setBannerIdx] = useState(0);
  const [favGenre, setFavGenre] = useState('Фантастика');
  const [subTab, setSubTab] = useState<'books' | 'shelf' | 'badges'>('books');

  const isOwn = currentUser === targetUsername;
  const savedIds: number[] = (() => {
    try { return JSON.parse(localStorage.getItem('vb_shelf_' + targetUsername) || '[]'); } catch { return []; }
  })();
  const shelfBooks = allBooks.filter((b) => savedIds.includes(b.id));

  useEffect(() => {
    setAvatar(localStorage.getItem('vb_av_' + targetUsername) || '📚');
    setBannerIdx(Number(localStorage.getItem('vb_bn_' + targetUsername) || 0));
    setFavGenre(localStorage.getItem('vb_fg_' + targetUsername) || 'Фантастика');
    axios.get('/api/profile/' + encodeURIComponent(targetUsername), { params: { viewer: currentUser } })
      .then((res) => {
        const bio = localStorage.getItem('vb_bio_' + targetUsername) || res.data.bio || '';
        setProfile({ ...res.data, bio });
        setBioDraft(bio);
      })
      .catch(() => {
        const userBooks = allBooks.filter((b) => b.author === targetUsername);
        const bio = localStorage.getItem('vb_bio_' + targetUsername) || 'Читатель и автор Verblume v2';
        setProfile({ username: targetUsername, role: 'author', bio, followers_count: 0, following_count: 0, is_subscribed: false, total_likes: userBooks.reduce((s, b) => s + (b.likes_count || 0), 0), books: userBooks, posts: [] });
        setBioDraft(bio);
      });
  }, [targetUsername, currentUser, allBooks.length]);

  const handleSubscribe = async () => {
    const res = await axios.post('/api/subscribe', { subscriber_name: currentUser, author_name: targetUsername });
    setProfile((prev) => (prev ? { ...prev, is_subscribed: res.data.subscribed, followers_count: res.data.followers_count } : prev));
  };

  const saveSettings = async () => {
    const cleanBio = bioDraft.trim();
    localStorage.setItem('vb_bio_' + targetUsername, cleanBio);
    localStorage.setItem('vb_av_' + targetUsername, avatar);
    localStorage.setItem('vb_bn_' + targetUsername, String(bannerIdx));
    localStorage.setItem('vb_fg_' + targetUsername, favGenre);
    await axios.put('/api/profile/' + encodeURIComponent(targetUsername), { bio: cleanBio }).catch(() => {});
    setProfile((prev) => (prev ? { ...prev, bio: cleanBio } : prev));
    setEditing(false);
  };

  if (!profile) return <div className="text-center py-12 opacity-70">Загрузка профиля...</div>;
  const shownBooks = subTab === 'books' ? profile.books : shelfBooks;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className={'h-32 bg-gradient-to-r ' + BANNERS[bannerIdx % BANNERS.length]} />
        <div className="p-6 pt-0 flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-start gap-4 -mt-10">
            <div className="w-20 h-20 rounded-2xl border-4 flex items-center justify-center text-3xl shadow-xl shrink-0" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--bg-card)' }}>{avatar}</div>
            <div className="pt-11 space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold">{profile.username}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>{profile.role === 'author' ? 'Автор' : 'Читатель'}</span>
                <span className="px-2.5 py-0.5 rounded-full text-xs border flex items-center gap-1" style={{ borderColor: 'var(--border-color)' }}><Sparkles className="w-3 h-3" style={{ color: 'var(--accent)' }} /> {favGenre}</span>
              </div>
              <p className="text-sm opacity-75 max-w-xl">{profile.bio}</p>
            </div>
          </div>
          <div className="flex flex-col justify-between items-end gap-3 pt-2">
            {isOwn ? (
              <button type="button" onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}><Edit3 className="w-3.5 h-3.5" /> {editing ? 'Закрыть' : 'Настроить профиль'}</button>
            ) : (
              <button type="button" onClick={handleSubscribe} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>{profile.is_subscribed ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}<span>{profile.is_subscribed ? 'Вы подписаны' : 'Подписаться'}</span></button>
            )}
            <div className="flex gap-4 text-center border rounded-xl px-4 py-2" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <div><div className="text-sm font-bold">{profile.books.length}</div><div className="text-[11px] opacity-65">Книг</div></div>
              <div><div className="text-sm font-bold">{shelfBooks.length}</div><div className="text-[11px] opacity-65">Полка</div></div>
              <div><div className="text-sm font-bold">{profile.followers_count}</div><div className="text-[11px] opacity-65">Подписчики</div></div>
              <div><div className="text-sm font-bold text-rose-400">{profile.total_likes}</div><div className="text-[11px] opacity-65">Лайки</div></div>
            </div>
          </div>
        </div>
      </div>

      {editing && (
        <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="flex flex-wrap gap-2">
            {AVATARS.map((av) => <button key={av} type="button" onClick={() => setAvatar(av)} className="w-9 h-9 rounded-xl border text-lg" style={{ borderColor: avatar === av ? 'var(--accent)' : 'var(--border-color)' }}>{av}</button>)}
            {GENRES.map((g) => <button key={g} type="button" onClick={() => setFavGenre(g)} className="px-3 py-1 rounded-xl border text-xs font-bold" style={favGenre === g ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { borderColor: 'var(--border-color)' }}>{g}</button>)}
          </div>
          <textarea rows={2} value={bioDraft} onChange={(e) => setBioDraft(e.target.value)} className="w-full border rounded-xl p-2.5 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
          <button type="button" onClick={saveSettings} className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Check className="w-4 h-4" /> Сохранить</button>
        </div>
      )}

      <div className="flex gap-2 flex-wrap">
        {([['books', 'Книги автора'], ['shelf', 'Моя полка'], ['badges', 'Достижения и посты']] as const).map(([id, lbl]) => (
          <button key={id} type="button" onClick={() => setSubTab(id)} className="px-4 py-1.5 rounded-xl border text-xs font-bold" style={subTab === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>{lbl}</button>
        ))}
      </div>

      {subTab === 'badges' ? (
        <ProfileBadges booksCount={profile.books.length} shelfCount={shelfBooks.length} likesCount={profile.total_likes} posts={profile.posts} />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {shownBooks.map((b) => (
            <div key={b.id} onClick={() => onOpenBook(b)} className="rounded-2xl border p-4 cursor-pointer space-y-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{b.genre}</div>
              <div className="font-bold text-base">{b.title}</div>
              <p className="text-xs opacity-75 line-clamp-2">{b.description}</p>
              <div className="text-xs font-bold flex items-center gap-1 pt-1" style={{ color: 'var(--accent)' }}><BookOpen className="w-3.5 h-3.5" /> Открыть →</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
