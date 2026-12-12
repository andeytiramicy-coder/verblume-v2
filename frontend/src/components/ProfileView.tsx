import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, BookOpen, Heart, Edit3, Check, UserPlus, UserCheck } from 'lucide-react';
import type { Book } from '../types';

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
  username: string;
  viewer?: { username: string; role: string } | null;
  allBooks: Book[];
  onOpenBook: (book: Book) => void;
}

export const ProfileView: React.FC<Props> = ({ username, viewer, allBooks, onOpenBook }) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [subTab, setSubTab] = useState<'books' | 'shelf' | 'posts'>('books');

  const isOwn = viewer?.username === username;
  const savedShelfIds: number[] = JSON.parse(localStorage.getItem(`vb_shelf_${username}`) || '[]');
  const shelfBooks = allBooks.filter((b) => savedShelfIds.includes(b.id));

  const loadProfile = async () => {
    const res = await axios.get(`/api/profile/${encodeURIComponent(username)}`, {
      params: { viewer: viewer?.username || '' },
    });
    const customBio = localStorage.getItem(`vb_bio_${username}`);
    const data: ProfileData = { ...res.data, bio: customBio || res.data.bio };
    setProfile(data);
    setBioDraft(data.bio);
  };

  useEffect(() => {
    loadProfile();
  }, [username, viewer?.username]);

  const handleSubscribe = async () => {
    if (!viewer) return alert('Войдите в аккаунт, чтобы подписаться');
    const res = await axios.post('/api/subscribe', {
      subscriber_name: viewer.username,
      author_name: username,
    });
    setProfile((prev) =>
      prev ? { ...prev, is_subscribed: res.data.subscribed, followers_count: res.data.followers_count } : prev
    );
  };

  const saveBio = async () => {
    const cleanBio = bioDraft.trim();
    localStorage.setItem(`vb_bio_${username}`, cleanBio);
    await axios.put(`/api/profile/${encodeURIComponent(username)}`, { bio: cleanBio }).catch(() => {});
    setProfile((prev) => (prev ? { ...prev, bio: cleanBio } : prev));
    setEditing(false);
  };

  if (!profile) {
    return <div className="text-center py-12 text-slate-400">Загрузка профиля...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-6 flex flex-col md:flex-row justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-700 flex items-center justify-center text-2xl font-extrabold text-white shrink-0">
            {profile.username[0]?.toUpperCase()}
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl font-bold text-slate-100">{profile.username}</h1>
              <span className="px-2.5 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-300 border border-amber-500/40">
                {profile.role === 'author' ? 'Автор' : profile.role}
              </span>
            </div>

            {editing ? (
              <div className="flex gap-2 pt-1">
                <input
                  value={bioDraft}
                  onChange={(e) => setBioDraft(e.target.value)}
                  className="bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-sm text-slate-100 w-72"
                />
                <button onClick={saveBio} className="px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Сохранить
                </button>
              </div>
            ) : (
              <p className="text-sm text-slate-400 max-w-xl">{profile.bio}</p>
            )}
          </div>
        </div>

        <div className="flex flex-col justify-between items-end gap-4">
          {isOwn ? (
            <button onClick={() => setEditing(!editing)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-semibold text-slate-200">
              <Edit3 className="w-3.5 h-3.5" /> {editing ? 'Отмена' : 'Редактировать профиль'}
            </button>
          ) : (
            <button
              onClick={handleSubscribe}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ${
                profile.is_subscribed ? 'bg-slate-800 text-amber-400 border border-amber-500/40' : 'bg-amber-600 hover:bg-amber-500 text-white'
              }`}
            >
              {profile.is_subscribed ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              <span>{profile.is_subscribed ? 'Вы подписаны' : 'Подписаться'}</span>
            </button>
          )}

          <div className="flex gap-5 text-center bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5">
            <div><div className="text-sm font-bold text-slate-100">{profile.books.length}</div><div className="text-[11px] text-slate-400 flex items-center gap-1"><BookOpen className="w-3 h-3" /> Книг</div></div>
            <div><div className="text-sm font-bold text-slate-100">{profile.followers_count}</div><div className="text-[11px] text-slate-400 flex items-center gap-1"><Users className="w-3 h-3" /> Подписчиков</div></div>
            <div><div className="text-sm font-bold text-rose-400">{profile.total_likes}</div><div className="text-[11px] text-slate-400 flex items-center gap-1"><Heart className="w-3 h-3" /> Лайков</div></div>
          </div>
        </div>
      </div>

      <div className="flex gap-2">
        {[
          { id: 'books', label: `Книги автора (${profile.books.length})` },
          { id: 'shelf', label: `Полка прочитанного (${shelfBooks.length})` },
          { id: 'posts', label: `Публикации (${profile.posts.length})` },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as 'books' | 'shelf' | 'posts')}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition ${
              subTab === t.id ? 'bg-amber-600 text-white' : 'bg-[#16181d] border border-slate-800 text-slate-400 hover:border-slate-600'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'books' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.books.map((b) => (
            <div key={b.id} onClick={() => onOpenBook(b)} className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl p-4 cursor-pointer space-y-2">
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">{b.genre}</span>
              <h3 className="font-bold text-base text-slate-100">{b.title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{b.description}</p>
            </div>
          ))}
          {!profile.books.length && <p className="text-sm text-slate-500">У пользователя пока нет опубликованных книг.</p>}
        </div>
      )}

      {subTab === 'shelf' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {shelfBooks.map((b) => (
            <div key={b.id} onClick={() => onOpenBook(b)} className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl p-4 cursor-pointer space-y-1">
              <h3 className="font-bold text-sm text-slate-100">{b.title}</h3>
              <p className="text-xs text-slate-400">Автор: {b.author}</p>
            </div>
          ))}
          {!shelfBooks.length && <p className="text-sm text-slate-500">Полка пока пуста — откройте любую книгу на витрине, и она сохранится здесь.</p>}
        </div>
      )}

      {subTab === 'posts' && (
        <div className="space-y-3">
          {profile.posts.map((p) => (
            <div key={p.id} className="bg-[#16181d] border border-slate-800 rounded-2xl p-4 text-sm text-slate-200 flex justify-between">
              <span>{p.content}</span>
              <span className="text-xs text-rose-400">❤️ {p.likes_count}</span>
            </div>
          ))}
          {!profile.posts.length && <p className="text-sm text-slate-500">Публикаций пока нет.</p>}
        </div>
      )}
    </div>
  );
};
