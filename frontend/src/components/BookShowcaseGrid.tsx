import React, { useState } from 'react';
import { BookOpen, Search, Bookmark } from 'lucide-react';
import type { Book } from '../types';

interface Props {
  books: Book[];
  onOpenBook: (book: Book) => void;
  onOpenProfile: (author: string) => void;
}

export const BookShowcaseGrid: React.FC<Props> = ({ books, onOpenBook, onOpenProfile }) => {
  const [selectedGenre, setSelectedGenre] = useState('Все');
  const [sortBy, setSortBy] = useState<'popular' | 'newest' | 'size'>('popular');
  const [search, setSearch] = useState('');
  const [favIds, setFavIds] = useState<number[]>(() => {
    try { return JSON.parse(localStorage.getItem('vb_fav_books') || '[]'); } catch { return []; }
  });

  const toggleFav = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const next = favIds.includes(id) ? favIds.filter((x) => x !== id) : [id, ...favIds];
    setFavIds(next);
    localStorage.setItem('vb_fav_books', JSON.stringify(next));
  };

  const genres = ['Все', 'Избранное', ...Array.from(new Set(books.flatMap((b) => (b.genre || '').split(',').map((g) => g.trim()).filter(Boolean))))];
  const q = search.trim().toLowerCase();

  const filtered = books
    .filter((b) => {
      if (selectedGenre === 'Избранное' && !favIds.includes(b.id)) return false;
      if (selectedGenre !== 'Все' && selectedGenre !== 'Избранное' && !(b.genre || '').includes(selectedGenre)) return false;
      return !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q);
    })
    .sort((a, b) => {
      if (sortBy === 'size') return (b.chars_count || 0) - (a.chars_count || 0);
      if (sortBy === 'newest') return b.id - a.id;
      return (b.likes_count || 0) - (a.likes_count || 0);
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-3 items-center justify-between">
        <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl border flex-1 min-w-[220px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <Search className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск книги или автора..." className="flex-1 bg-transparent text-sm focus:outline-none" />
        </div>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="border rounded-xl px-3 py-2 text-xs font-bold" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <option value="popular">По популярности</option>
          <option value="newest">Сначала новинки</option>
          <option value="size">По объёму знаков</option>
        </select>
      </div>

      <div className="flex gap-2 flex-wrap">
        {genres.map((g) => (
          <button key={g} type="button" onClick={() => setSelectedGenre(g)} className="px-3.5 py-1.5 rounded-full border text-xs font-bold transition" style={selectedGenre === g ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtered.map((b) => {
          const isFav = favIds.includes(b.id);
          const savedBm = localStorage.getItem('vb_bm_' + b.id);
          return (
            <div key={b.id} onClick={() => onOpenBook(b)} className="rounded-2xl border overflow-hidden cursor-pointer flex flex-col justify-between hover:-translate-y-1 transition shadow-lg" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <div>
                <div style={{ background: 'linear-gradient(145deg, ' + (b.color || '#e67700') + ' 0%, #0f172a 88%)' }} className="h-36 p-4 flex flex-col justify-between text-white relative">
                  {b.cover_url && <img src={b.cover_url} alt={b.title} className="absolute inset-0 w-full h-full object-cover opacity-75" />}
                  <div className="relative z-10 flex justify-between items-start">
                    <span className="text-[11px] px-2 py-0.5 rounded-lg bg-black/60 font-semibold">{b.genre}</span>
                    <button type="button" onClick={(e) => toggleFav(e, b.id)} className="p-1.5 rounded-lg bg-black/60 hover:scale-110 transition">
                      <Bookmark className={'w-4 h-4 ' + (isFav ? 'text-amber-400 fill-amber-400' : 'text-white')} />
                    </button>
                  </div>
                  <h3 className="relative z-10 font-bold text-lg leading-tight drop-shadow">{b.title}</h3>
                </div>
                <div className="p-4 space-y-2">
                  <button type="button" onClick={(e) => { e.stopPropagation(); onOpenProfile(b.author); }} className="text-xs font-bold underline decoration-dotted" style={{ color: 'var(--accent)' }}>{b.author}</button>
                  <p className="text-xs opacity-75 line-clamp-3">{b.description}</p>
                </div>
              </div>
              <div className="px-4 py-3 border-t flex justify-between items-center text-xs" style={{ borderColor: 'var(--border-color)' }}>
                <span className="opacity-70">{savedBm !== null ? `Закладка: гл. ${Number(savedBm) + 1}` : `${(b.chars_count || 0).toLocaleString('ru-RU')} зн.`}</span>
                <span className="font-bold flex items-center gap-1" style={{ color: 'var(--accent)' }}><BookOpen className="w-3.5 h-3.5" /> Читать</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
