import React, { useState } from 'react';
import { Users, BookOpen, Star, Plus, Pin } from 'lucide-react';
import type { Book } from '../types';

interface Props {
  books: Book[];
  onOpenChat: (roomId: string) => void;
}

const DEFAULT_GENRE_CHATS = ['ЛитРПГ и Фантастика', 'Постапокалипсис', 'Фэнтези', 'Молодёжная проза (YA)'];

export const RightDrawerSidebar: React.FC<Props> = ({ books, onOpenChat }) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const [genres, setGenres] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('vb_my_genres') || 'null') || []; } catch { return []; }
  });
  const expanded = hovered || pinned;

  const addGenreRoom = () => {
    const next = DEFAULT_GENRE_CHATS.find((g) => !genres.includes(g)) || window.prompt('Введите жанр сообщества:');
    if (!next || !next.trim()) return;
    const upd = [...genres, next.trim()];
    setGenres(upd);
    localStorage.setItem('vb_my_genres', JSON.stringify(upd));
  };

  return (
    <div className="hidden xl:block w-14 shrink-0 relative z-20">
      <aside
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={'fixed top-0 right-0 h-screen border-l overflow-hidden shadow-2xl transition-[width] duration-300 ease-in-out ' + (expanded ? 'w-72' : 'w-14')}
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="w-72 h-full relative">
          <div className={'w-14 py-4 flex flex-col items-center gap-5 transition-opacity duration-200 ' + (expanded ? 'opacity-0 pointer-events-none absolute inset-0' : 'opacity-100')}>
            <button type="button" onClick={() => setPinned(true)} className="flex flex-col items-center gap-1 opacity-75 hover:opacity-100">
              <Users className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span className="text-[9px]">Группы</span>
            </button>
            <button type="button" onClick={() => setPinned(true)} className="flex flex-col items-center gap-1 opacity-75 hover:opacity-100">
              <BookOpen className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span className="text-[9px]">Клубы</span>
            </button>
            <button type="button" onClick={() => setPinned(true)} className="flex flex-col items-center gap-1 opacity-75 hover:opacity-100">
              <Star className="w-5 h-5" style={{ color: 'var(--accent)' }} />
              <span className="text-[9px]">Сообщества</span>
            </button>
          </div>

          <div className={'w-72 p-4 space-y-5 transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'opacity-0 pointer-events-none')}>
            <div className="flex items-center justify-between border-b pb-2.5" style={{ borderColor: 'var(--border-color)' }}>
              <span className="text-xs font-bold flex items-center gap-1.5"><Users className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Сообщества</span>
              <button type="button" onClick={() => setPinned((p) => !p)} className="p-1 rounded border" style={{ borderColor: pinned ? 'var(--accent)' : 'var(--border-color)', color: pinned ? 'var(--accent)' : 'var(--text-muted)' }}>
                <Pin className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="space-y-2">
              <div className="text-xs font-bold flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Активные клубы книг</div>
              {books.slice(0, 4).map((b) => (
                <button key={b.id} type="button" onClick={() => onOpenChat('book_' + b.id + '_chat')} className="w-full text-left p-2 rounded-xl border text-xs truncate hover:opacity-85" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                  {b.title}
                </button>
              ))}
            </div>
            <div className="space-y-2.5">
              <div className="text-xs font-bold flex items-center gap-1.5"><Star className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Жанровые сообщества</div>
              <button type="button" onClick={addGenreRoom} className="w-full py-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                <Plus className="w-3.5 h-3.5" /> Добавить жанр
              </button>
              {genres.length === 0 ? (
                <p className="text-[11px] opacity-65 leading-relaxed">Список пуст. Нажмите «+ Добавить жанр», чтобы выбрать сообщества.</p>
              ) : (
                genres.map((g) => (
                  <button key={g} type="button" onClick={() => onOpenChat('genre_' + g)} className="w-full text-left p-2 rounded-xl border text-xs font-semibold truncate" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                    # {g}
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
