import React, { useRef, useState } from 'react';
import { Heart, MessageCircle, Bookmark, Play, Radio, ChevronUp, ChevronDown } from 'lucide-react';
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
  const [activeIdx, setActiveIdx] = useState(0);
  const feedRef = useRef<HTMLDivElement>(null);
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

  const scrollToShort = (idx: number) => {
    const el = feedRef.current;
    if (!el || books.length === 0) return;
    const clamped = Math.max(0, Math.min(books.length - 1, idx));
    setActiveIdx(clamped);
    const card = el.children[clamped] as HTMLElement | undefined;
    card?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleFeedScroll = () => {
    const el = feedRef.current;
    if (!el || el.clientHeight === 0) return;
    const idx = Math.round(el.scrollTop / el.clientHeight);
    if (idx !== activeIdx && idx >= 0 && idx < books.length) setActiveIdx(idx);
  };

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-20 flex justify-center py-1">
        <div className="inline-flex p-1 rounded-full border shadow-lg backdrop-blur-md" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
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
        <div className="max-w-md mx-auto relative">
          <div
            ref={feedRef}
            onScroll={handleFeedScroll}
            className="h-[calc(100vh-170px)] min-h-[500px] max-h-[680px] overflow-y-auto snap-y snap-mandatory rounded-3xl border shadow-2xl scroll-smooth"
            style={{ borderColor: 'var(--border-color)', scrollbarWidth: 'none' }}
          >
            {books.map((b, idx) => {
              const isSaved = savedIds.includes(b.id);
              return (
                <div
                  key={b.id}
                  className="relative h-full w-full snap-start snap-always p-5 flex flex-col justify-between overflow-hidden shrink-0"
                  style={{
                    background: 'linear-gradient(160deg, ' + (b.color || '#d97706') + ' 0%, #0f172a 78%)',
                  }}
                >
                  {b.video_url && idx === activeIdx && (
                    <video src={b.video_url} autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover opacity-65" />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2.5 py-1 rounded-lg bg-black/55 text-xs font-semibold text-white">{b.genre}</span>
                      <span className="px-2.5 py-1 rounded-lg bg-black/55 text-xs text-slate-200">{(b.chars_count || 0).toLocaleString('ru-RU')} зн.</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-black/55 text-[11px] font-bold text-white/85">
                      {idx + 1} / {books.length}
                    </span>
                  </div>

                  <div className="relative z-10 my-auto pr-14 space-y-3">
                    <blockquote className="p-4 rounded-2xl bg-black/65 backdrop-blur-md border-l-4 text-base font-medium leading-relaxed text-white" style={{ borderColor: 'var(--accent)' }}>
                      «{b.teaser}»
                    </blockquote>
                    <p className="text-xs text-slate-200 drop-shadow line-clamp-3">{b.description}</p>
                  </div>

                  <div className="relative z-10 flex items-end justify-between gap-3">
                    <div className="p-3 rounded-2xl bg-black/65 backdrop-blur-md flex-1 min-w-0">
                      <h3 className="font-bold text-base text-white truncate">{b.title}</h3>
                      <button type="button" onClick={() => onOpenProfile(b.author)} className="text-xs text-amber-300 underline decoration-dotted mb-2 block truncate">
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

                    <div className="flex flex-col gap-2.5 items-center shrink-0">
                      <button type="button" onClick={() => onLikeBook(b.id)} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                        <span className="w-10 h-10 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
                          <Heart className="w-5 h-5 text-rose-400" />
                        </span>
                        <span>{b.likes_count || 0}</span>
                      </button>
                      <button type="button" onClick={() => onOpenChat('book_' + b.id + '_chat')} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                        <span className="w-10 h-10 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
                          <MessageCircle className="w-5 h-5 text-sky-400" />
                        </span>
                        <span>Чат</span>
                      </button>
                      <button type="button" onClick={() => toggleShelf(b.id)} className="flex flex-col items-center gap-1 text-white text-xs font-bold">
                        <span className="w-10 h-10 rounded-full bg-black/65 border border-white/20 flex items-center justify-center hover:scale-110 transition">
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

          {books.length > 1 && (
            <div className="hidden sm:flex flex-col gap-2 absolute -right-12 top-1/2 -translate-y-1/2">
              <button type="button" onClick={() => scrollToShort(activeIdx - 1)} disabled={activeIdx === 0} className="w-9 h-9 rounded-full border flex items-center justify-center disabled:opacity-30 transition" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <ChevronUp className="w-4 h-4" />
              </button>
              <button type="button" onClick={() => scrollToShort(activeIdx + 1)} disabled={activeIdx >= books.length - 1} className="w-9 h-9 rounded-full border flex items-center justify-center disabled:opacity-30 transition" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <ChevronDown className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <LiveStreamPanel username={username} />
      )}
    </div>
  );
};
