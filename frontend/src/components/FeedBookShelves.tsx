import React, { useRef, useState } from 'react';
import { Heart, ChevronLeft, ChevronRight } from 'lucide-react';
import type { Book } from '../types';
import { GENRES_TREE } from '../data/genresTree';

interface Props {
  books: Book[];
  searchQuery: string;
  onOpenBook: (book: Book) => void;
}

const BookCarouselRow: React.FC<{
  title: string;
  subtitle: string;
  list: Book[];
  mode: 'top' | 'new' | 'upd';
  onOpenBook: (book: Book) => void;
}> = ({ title, subtitle, list, mode, onOpenBook }) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(0);

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    setPos(max > 0 ? Math.round((el.scrollLeft / max) * 100) : 0);
  };

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setPos(val);
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    el.scrollLeft = (val / 100) * max;
  };

  const step = (dir: number) => {
    trackRef.current?.scrollBy({ left: dir * 360, behavior: 'smooth' });
  };

  return (
    <section className="space-y-2.5 min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-bold text-base leading-tight">{title}</h3>
          <p className="text-[11px] opacity-60">{subtitle}</p>
        </div>

        <div className="flex items-center gap-2 flex-1 max-w-xs ml-auto">
          <button type="button" onClick={() => step(-1)} className="p-1 rounded-lg border shrink-0 hover:opacity-80" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <ChevronLeft className="w-4 h-4" />
          </button>
          <input
            type="range"
            min={0}
            max={100}
            value={pos}
            onChange={handleSlider}
            aria-label={'Бегунок: ' + title}
            className="flex-1 h-1.5 rounded-lg cursor-grab accent-amber-500"
          />
          <button type="button" onClick={() => step(1)} className="p-1 rounded-lg border shrink-0 hover:opacity-80" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={handleScroll}
        className="flex flex-nowrap gap-3 overflow-x-auto pb-2 snap-x"
      >
        {list.map((b, idx) => (
          <div
            key={mode + '_' + b.id}
            onClick={() => onOpenBook(b)}
            className="w-[168px] min-w-[168px] max-w-[168px] shrink-0 snap-start rounded-xl border overflow-hidden cursor-pointer hover:-translate-y-1 transition flex flex-col justify-between"
            style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            <div style={{ background: 'linear-gradient(155deg, ' + (b.color || '#d97706') + ' 0%, #0f172a 92%)' }} className="h-36 p-2.5 flex flex-col justify-between text-white relative">
              {b.cover_url && <img src={b.cover_url} alt={b.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
              <div className="relative z-10 flex items-center justify-between gap-1">
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/55 truncate max-w-[75%]">{b.genre.split(',')[0]}</span>
                {mode === 'top' && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-amber-500 text-black">#{idx + 1}</span>}
                {mode === 'new' && <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500 text-black">NEW</span>}
              </div>
              <div className="relative z-10">
                <div className="text-xs font-bold line-clamp-2 leading-tight">{b.title}</div>
                <div className="text-[10px] opacity-75 mt-0.5">{(b.chars_count || 0).toLocaleString('ru-RU')} зн.</div>
              </div>
            </div>
            <div className="p-2.5 space-y-1">
              <div className="text-xs font-bold truncate">{b.title}</div>
              <div className="text-[11px] opacity-65 truncate">{b.author}</div>
              <div className="text-[11px] opacity-75 flex items-center gap-1 pt-0.5"><Heart className="w-3 h-3 text-rose-500" /> {b.likes_count || 0} • 1 гл.</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export const FeedBookShelves: React.FC<Props> = ({ books, searchQuery, onOpenBook }) => {
  const [catId, setCatId] = useState('all');
  const [subId, setSubId] = useState('all');
  const q = searchQuery.trim().toLowerCase();

  const activeCat = GENRES_TREE.find((c) => c.id === catId) || GENRES_TREE[0];
  const activeSub = activeCat.subgenres.find((s) => s.id === subId);

  const filtered = books.filter((b) => {
    const hay = `${b.genre || ''} ${b.description || ''} ${b.title || ''}`.toLowerCase();
    const matchCat = activeCat.id === 'all' || activeCat.keywords.some((kw) => hay.includes(kw));
    const matchSub = !activeSub || activeSub.keywords.some((kw) => hay.includes(kw));
    const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || hay.includes(q);
    return matchCat && matchSub && matchQ;
  });

  const topBooks = [...filtered].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0)).slice(0, 12);
  const newBooks = [...filtered].sort((a, b) => b.id - a.id).slice(0, 12);
  const updatedBooks = filtered.slice(0, 12);

  return (
    <div className="space-y-5 min-w-0">
      <div className="space-y-2.5">
        <div className="flex gap-2 flex-wrap">
          {GENRES_TREE.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => { setCatId(c.id); setSubId('all'); }}
              className="px-3.5 py-1.5 rounded-full border text-xs font-bold transition"
              style={catId === c.id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              {c.label}
            </button>
          ))}
        </div>

        {activeCat.subgenres.length > 0 && (
          <div className="flex gap-1.5 flex-wrap pl-1">
            <button
              type="button"
              onClick={() => setSubId('all')}
              className="px-3 py-1 rounded-full border text-[11px] font-semibold transition"
              style={subId === 'all' ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', opacity: 0.8 }}
            >
              Все поджанры ({activeCat.label})
            </button>
            {activeCat.subgenres.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubId(s.id)}
                className="px-3 py-1 rounded-full border text-[11px] font-semibold transition"
                style={subId === s.id ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', opacity: 0.8 }}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <BookCarouselRow title="Топ книг" subtitle="Самые популярные среди читателей" list={topBooks} mode="top" onOpenBook={onOpenBook} />
      <BookCarouselRow title="Новинки" subtitle="Свежие истории на платформе" list={newBooks} mode="new" onOpenBook={onOpenBook} />
      <BookCarouselRow title="Недавно обновлённые" subtitle="Новые главы и продолжения" list={updatedBooks} mode="upd" onOpenBook={onOpenBook} />
    </div>
  );
};
