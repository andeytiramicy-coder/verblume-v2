import React, { useState } from 'react';
import { Heart } from 'lucide-react';
import type { Book } from '../types';

interface Props {
  books: Book[];
  searchQuery: string;
  onOpenBook: (book: Book) => void;
}

const GENRE_FILTERS = ['Все жанры', 'ЛитРПГ и Фантастика', 'Постапокалипсис', 'Фэнтези', 'Молодёжная проза (YA)', 'Триллер и Хоррор'];

export const FeedBookShelves: React.FC<Props> = ({ books, searchQuery, onOpenBook }) => {
  const [genre, setGenre] = useState('Все жанры');
  const q = searchQuery.trim().toLowerCase();

  const filtered = books.filter((b) => {
    const matchG = genre === 'Все жанры' || (b.genre || '').toLowerCase().includes(genre.toLowerCase().split(' ')[0]);
    const matchQ = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    return matchG && matchQ;
  });

  const topBooks = [...filtered].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0)).slice(0, 6);
  const newBooks = [...filtered].sort((a, b) => b.id - a.id).slice(0, 6);
  const updatedBooks = filtered.slice(0, 6);

  const renderShelf = (title: string, subtitle: string, list: Book[], mode: 'top' | 'new' | 'upd') => (
    <section className="space-y-2.5">
      <div className="flex items-end justify-between">
        <div>
          <h3 className="font-bold text-base leading-tight">{title}</h3>
          <p className="text-[11px] opacity-60">{subtitle}</p>
        </div>
        <span className="text-[11px] opacity-55">{list.length} кн.</span>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {list.map((b, idx) => (
          <div key={mode + '_' + b.id} onClick={() => onOpenBook(b)} className="rounded-xl border overflow-hidden cursor-pointer hover:-translate-y-1 transition flex flex-col justify-between" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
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

  return (
    <div className="space-y-6">
      <div className="flex gap-2 flex-wrap">
        {GENRE_FILTERS.map((g) => (
          <button key={g} type="button" onClick={() => setGenre(g)} className="px-3.5 py-1.5 rounded-full border text-xs font-bold transition" style={genre === g ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {g}
          </button>
        ))}
      </div>
      {renderShelf('Топ книг', 'Самые популярные среди читателей', topBooks, 'top')}
      {renderShelf('Новинки', 'Свежие истории на платформе', newBooks, 'new')}
      {renderShelf('Недавно обновлённые', 'Новые главы и продолжения', updatedBooks, 'upd')}
    </div>
  );
};
