import React, { useState } from 'react';
import { Heart, MessageCircle, Bookmark, Play, Radio } from 'lucide-react';
import type { Book } from '../types';
import { LiveStreamPanel } from './LiveStreamPanel';

interface Props {
  books: Book[];
  username: string;
  onOpenBook: (book: Book) => void;
  onLikeBook: (bookId: number) => void;
  onOpenChat: (roomId: string) => void;
  onOpenProfile: (author: string) => void;
}

export const ShortsLive: React.FC<Props> = ({
  books,
  username,
  onOpenBook,
  onLikeBook,
  onOpenChat,
  onOpenProfile,
}) => {
  const [subTab, setSubTab] = useState<'shorts' | 'live'>('shorts');
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_shelf_' + username) || '[]');
    } catch {
      return [];
    }
  });

  const toggleShelf = (bookId: number) => {
    const next = savedIds.includes(bookId) ? savedIds.filter((x) => x !== bookId) : [bookId, ...savedIds];
    setSavedIds(next);
    localStorage.setItem('vb_shelf_' + username, JSON.stringify(next));
  };

  return (
    <div className="space-y-5">
      <div className="flex justify-center">
        <div className="inline-flex p-1 rounded-full border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <button
            type="button"
            onClick={() => setSubTab('shorts')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition"
            style={subTab === 'shorts' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { opacity: 0.75 }}
          >
            <Play className="w-3.5 h-3.5" /> Книжные шортсы
          </button>
          <button
            type="button"
            onClick={() => setSubTab('live')}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition"
            style={subTab === 'live' ? { backgroundColor: '#dc2626', color: '#ffffff' } : { opacity: 0.75 }}
          >
            <Radio className="w-3.5 h-3.5" /> LIVE эфиры
          </button>
        </div>
      </div>

      {subTab === 'shorts' ? (
        <div className="max-w-md mx-auto space-y-6">
          {books.map((b) => {
            const isSaved = savedIds.includes(b.id);
            return (
              <div
                key={b.id}
                className="relative rounded-3xl border p-6 min-h-[540px] flex flex-col justify-between overflow-hidden shadow-2xl"
                style={{
                  background: 'linear-gradient(160deg, ' + (b.color || '#d97706') + ' 0%, #0f172a 78%)',
                  borderColor: 'var(--border-color)',
                }}
              >
                {b.video_url && (
                  <video src={b.video_url} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-65" />
                )}
                <div className="relative z-10 flex flex-wrap gap-2">
                  <span className="px-2.5 py-1 rounded-lg bg-black/55 text-xs font-semibold text-white">{b.genre}</span>
                  <span className="px-2.5 py-1 rounded-lg bg-black/55 text-xs text-slate-200">{(b.chars_count || 0).toLocaleString('ru-RU')} зн.</span>
                </div>

                <div className="relative z-10 my-auto pr-14 space-y-3">
                  <blockquote className="p-4 rounded-2xl bg-black/65 backdrop-blur-md border-l-4 text-base font-medium leading-relaxed text-white" style={{ borderColor: 'var(--accent)' }}>
                    «{b.teaser}»
                  </blockquote>
                  <p className="text-xs text-slate-200 drop-shadow">{b.description}</p>
                </div>

                <div className="relative z-10 flex items-end justify-between gap-3">
                  <div className="p-3 rounded-2xl bg-black/65 backdrop-blur-md flex-1">
                    <h3 className="font-bold text-base text-white">{b.title}</h3>
                    <button type="button" onClick={() => onOpenProfile(b.author)} className="text-xs text-amber-300 underline decoration-dotted mb-2 block">
                      {b.author}
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenBook(b)}
                      className="px-4 py-1.5 rounded-xl text-xs font-bold"
                      style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
                    >
                      Читать книгу
                    </button>
                  </div>

                  <div className="flex flex-col gap-3 items-center">
                    <button type="button" onClick={() => onLikeBook(b.id)} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                      <span className="w-11 h-11 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
                        <Heart className="w-5 h-5 text-rose-400" />
                      </span>
                      <span>{b.likes_count || 0}</span>
                    </button>
                    <button type="button" onClick={() => onOpenChat('book_' + b.id + '_chat')} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                      <span className="w-11 h-11 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
                        <MessageCircle className="w-5 h-5 text-sky-400" />
                      </span>
                      <span>Чат</span>
                    </button>
                    <button type="button" onClick={() => toggleShelf(b.id)} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                      <span className="w-11 h-11 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
                        <Bookmark className={'w-5 h-5 ' + (isSaved ? 'text-emerald-400 fill-emerald-400' : 'text-amber-300')} />
                      </span>
                      <span>{isSaved ? 'В полке' : 'Полка'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <LiveStreamPanel username={username} />
      )}
    </div>
  );
};
