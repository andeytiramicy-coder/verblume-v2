import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Heart, Edit3, Check, UserPlus, UserCheck, PlusCircle, Sparkles } from 'lucide-react';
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
  onCreateBook?: () => void;
}

const AVATARS = ['📚', '🦊', '🦉', '🐉', '✨', '🖋️', '🌙', '🔥'];
const BANNERS = [
  'from-amber-600 via-orange-700 to-slate-900',
  'from-purple-700 via-indigo-800 to-slate-900',
  'from-emerald-600 via-teal-800 to-slate-900',
  'from-rose-600 via-pink-800 to-slate-900',
];
const GENRES = ['Фантастика', 'Фэнтези', 'Детектив', 'Романтика', 'Киберпанк', 'Мистика'];

export const ProfileView: React.FC<Props> = ({ username, viewer, allBooks, onOpenBook, onCreateBook }) => {
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [editing, setEditing] = useState(false);
  const [bioDraft, setBioDraft] = useState('');
  const [avatar, setAvatar] = useState(() => localStorage.getItem('vb_av_' + username) || '📚');
  const [bannerIdx, setBannerIdx] = useState(() => Number(localStorage.getItem('vb_bn_' + username) || 0));
  const [favGenre, setFavGenre] = useState(() => localStorage.getItem('vb_fg_' + username) || 'Фантастика');
  const [subTab, setSubTab] = useState<'books' | 'shelf' | 'posts' | 'network'>('books');

  const isOwn = viewer?.username === username;
  const savedShelfIds: number[] = JSON.parse(localStorage.getItem('vb_shelf_' + username) || '[]');
  const shelfBooks = allBooks.filter((b) => savedShelfIds.includes(b.id));
  const totalReadChars = shelfBooks.reduce((acc, b) => acc + (b.chars_count || 0), 0);

  const loadProfile = async () => {
    setAvatar(localStorage.getItem('vb_av_' + username) || '📚');
    setBannerIdx(Number(localStorage.getItem('vb_bn_' + username) || 0));
    setFavGenre(localStorage.getItem('vb_fg_' + username) || 'Фантастика');
    try {
      const res = await axios.get('/api/profile/' + encodeURIComponent(username), {
        params: { viewer: viewer?.username || '' },
      });
      const customBio = localStorage.getItem('vb_bio_' + username);
      const data: ProfileData = { ...res.data, bio: customBio || res.data.bio };
      setProfile(data);
      setBioDraft(data.bio);
    } catch {
      const userBooks = allBooks.filter((b) => b.author === username);
      const fallback: ProfileData = {
        username,
        role: 'Автор',
        bio: localStorage.getItem('vb_bio_' + username) || 'Автор и читатель платформы Verblume v2',
        followers_count: 0,
        following_count: 0,
        is_subscribed: false,
        total_likes: userBooks.reduce((s, b) => s + (b.likes_count || 0), 0),
        books: userBooks,
        posts: [],
      };
      setProfile(fallback);
      setBioDraft(fallback.bio);
    }
  };

  useEffect(() => {
    loadProfile();
  }, [username, viewer?.username, allBooks.length]);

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

  const saveSettings = async () => {
    const cleanBio = bioDraft.trim();
    localStorage.setItem('vb_bio_' + username, cleanBio);
    localStorage.setItem('vb_av_' + username, avatar);
    localStorage.setItem('vb_bn_' + username, String(bannerIdx));
    localStorage.setItem('vb_fg_' + username, favGenre);
    await axios.put('/api/profile/' + encodeURIComponent(username), { bio: cleanBio }).catch(() => {});
    setProfile((prev) => (prev ? { ...prev, bio: cleanBio } : prev));
    setEditing(false);
  };

  if (!profile) {
    return <div className="text-center py-12 text-slate-400">Загрузка профиля...</div>;
  }

return (
    <div className="space-y-6">
      <div className="bg-[#16181d] border border-slate-800 rounded-2xl overflow-hidden">
        <div className={'h-32 bg-gradient-to-r ' + BANNERS[bannerIdx % BANNERS.length] + ' relative p-4 flex justify-end items-start'}>
          {isOwn && onCreateBook && (
            <button
              onClick={onCreateBook}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-black/50 hover:bg-black/70 text-white text-xs font-semibold backdrop-blur transition"
            >
              <PlusCircle className="w-4 h-4 text-amber-400" /> Новая книга
            </button>
          )}
        </div>

        <div className="p-6 pt-0 flex flex-col md:flex-row justify-between gap-6">
          <div className="flex items-start gap-4 -mt-10">
            <div className="w-20 h-20 rounded-2xl bg-slate-900 border-4 border-[#16181d] flex items-center justify-center text-3xl shadow-xl shrink-0">
              {avatar}
            </div>
            <div className="pt-11 space-y-1.5">
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="text-xl font-bold text-slate-100">{profile.username}</h1>
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-amber-500/20 text-amber-400 border border-amber-500/40 font-semibold">
                  {profile.role === 'author' ? 'Автор' : profile.role}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs bg-purple-500/15 text-purple-300 border border-purple-500/30 flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> {favGenre}
                </span>
              </div>
              <p className="text-sm text-slate-400 max-w-xl">{profile.bio}</p>
            </div>
          </div>

          <div className="flex flex-col justify-between items-end gap-4 pt-2">
            {isOwn ? (
              <button
                onClick={() => setEditing(!editing)}
                className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
              >
                <Edit3 className="w-3.5 h-3.5" /> {editing ? 'Закрыть настройки' : 'Настроить профиль'}
              </button>
            ) : (
              <button
                onClick={handleSubscribe}
                className={'flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition ' + (
                  profile.is_subscribed ? 'bg-slate-800 text-amber-400 border border-amber-500/40' : 'bg-amber-600 hover:bg-amber-500 text-white'
                )}
              >
                {profile.is_subscribed ? <UserCheck className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                <span>{profile.is_subscribed ? 'Вы подписаны' : 'Подписаться'}</span>
              </button>
            )}

            <div className="flex flex-wrap gap-4 text-center bg-slate-900/90 border border-slate-800 rounded-xl px-4 py-2.5">
              <div><div className="text-sm font-bold text-slate-100">{profile.books.length}</div><div className="text-[11px] text-slate-400">Книг</div></div>
              <div><div className="text-sm font-bold text-slate-100">{shelfBooks.length}</div><div className="text-[11px] text-slate-400">Прочитано</div></div>
              <div><div className="text-sm font-bold text-amber-400">{totalReadChars.toLocaleString()}</div><div className="text-[11px] text-slate-400">Знаков</div></div>
              <div><div className="text-sm font-bold text-slate-100">{profile.followers_count}</div><div className="text-[11px] text-slate-400">Подписчиков</div></div>
              <div><div className="text-sm font-bold text-rose-400">{profile.total_likes}</div><div className="text-[11px] text-slate-400">Лайков</div></div>
            </div>
          </div>
        </div>

{editing && isOwn && (
          <div className="px-6 pb-6 pt-4 border-t border-slate-800 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Аватар</label>
                <div className="flex flex-wrap gap-1.5">
                  {AVATARS.map((a) => (
                    <button key={a} type="button" onClick={() => setAvatar(a)} className={'w-9 h-9 rounded-xl text-lg flex items-center justify-center border ' + (avatar === a ? 'border-amber-500 bg-amber-500/20' : 'border-slate-700 bg-slate-900')}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Цвет обложки</label>
                <div className="flex gap-2">
                  {BANNERS.map((b, i) => (
                    <button key={i} type="button" onClick={() => setBannerIdx(i)} className={'w-10 h-9 rounded-xl bg-gradient-to-r ' + b + ' border-2 ' + (bannerIdx === i ? 'border-white' : 'border-transparent')} />
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Любимый жанр</label>
                <select value={favGenre} onChange={(e) => setFavGenre(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-100">
                  {GENRES.map((g) => <option key={g} value={g}>{g}</option>)}
                </select>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 items-center">
              <input value={bioDraft} onChange={(e) => setBioDraft(e.target.value)} placeholder="О себе..." className="flex-1 min-w-[240px] bg-slate-900 border border-slate-700 rounded-xl px-3.5 py-2 text-sm text-slate-100" />
              <button type="button" onClick={saveSettings} className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5">
                <Check className="w-4 h-4" /> Сохранить изменения
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'books', label: 'Книги автора (' + profile.books.length + ')' },
          { id: 'shelf', label: 'Полка прочитанного (' + shelfBooks.length + ')' },
          { id: 'posts', label: 'Публикации (' + profile.posts.length + ')' },
          { id: 'network', label: 'Подписчики и подписки (' + profile.followers_count + ' / ' + profile.following_count + ')' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setSubTab(t.id as 'books' | 'shelf' | 'posts' | 'network')}
            className={'px-4 py-2 rounded-xl text-xs font-semibold transition ' + (
              subTab === t.id ? 'bg-amber-600 text-white' : 'bg-[#16181d] border border-slate-800 text-slate-400 hover:border-slate-600'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {subTab === 'books' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {profile.books.map((b) => (
            <div key={b.id} onClick={() => onOpenBook(b)} className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl p-4 cursor-pointer space-y-2 transition">
              <div className="flex justify-between items-center">
                <span className="text-[11px] px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-400">{b.genre}</span>
                <span className="text-xs text-rose-400 flex items-center gap-1"><Heart className="w-3 h-3" /> {b.likes_count || 0}</span>
              </div>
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
            <div key={b.id} onClick={() => onOpenBook(b)} className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl p-4 cursor-pointer space-y-1 transition">
              <span className="text-[11px] text-amber-400">{b.genre}</span>
              <h3 className="font-bold text-sm text-slate-100">{b.title}</h3>
              <p className="text-xs text-slate-400">Автор: {b.author} • {(b.chars_count || 0).toLocaleString()} зн.</p>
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

      {subTab === 'network' && (
        <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 flex items-center gap-4">
          <Users className="w-6 h-6 text-amber-400" />
          <div className="text-sm text-slate-300">
            Подписчиков: <strong className="text-slate-100">{profile.followers_count}</strong> • Подписок: <strong className="text-slate-100">{profile.following_count}</strong>
          </div>
        </div>
      )}
    </div>
  );
};
