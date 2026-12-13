import React, { useState, useEffect } from 'react';
import { Volume2, Square, MessageCircle, Share2, BookOpen, Fish } from 'lucide-react';
import type { Book, Chapter } from '../types';
import { BookComments } from './BookComments';

interface Props {
  books: Book[];
  activeBook: Book | null;
  chapters: Chapter[];
  curChapter: number;
  setCurChapter: (idx: number) => void;
  fontSize: number;
  setFontSize: (fn: (s: number) => number) => void;
  comments: any[];
  newComment: string;
  setNewComment: (v: string) => void;
  onOpenBook: (book: Book) => void;
  onBack: () => void;
  onAddComment: (e: React.FormEvent) => void;
  onReact: (commentId: number, emoji: string) => void;
  onOpenChat: (roomId: string) => void;
  onOpenProfile: (author: string) => void;
}

function rewardBloomFish(): void {
  try {
    const raw = JSON.parse(localStorage.getItem('vb_bloom_state') || 'null') || {
      fish: 3,
      xp: 0,
      hunger: 80,
      mood: 85,
      hat: 'none',
    };
    raw.fish = (raw.fish || 0) + 1;
    raw.xp = (raw.xp || 0) + 10;
    localStorage.setItem('vb_bloom_state', JSON.stringify(raw));
    window.dispatchEvent(new Event('storage'));
  } catch {}
}

export const ShowcaseReader: React.FC<Props> = ({
  books,
  activeBook,
  chapters,
  curChapter,
  setCurChapter,
  fontSize,
  setFontSize,
  onOpenBook,
  onBack,
  onOpenChat,
  onOpenProfile,
}) => {
  const [selectedGenre, setSelectedGenre] = useState('Все');
  const [search, setSearch] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fishToast, setFishToast] = useState(false);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    if (activeBook) {
      rewardBloomFish();
      setFishToast(true);
      const t = setTimeout(() => setFishToast(false), 2600);
      return () => clearTimeout(t);
    }
  }, [activeBook?.id, curChapter]);

  const toggleSpeak = (html: string) => {
    if (!window.speechSynthesis) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(plain);
    utter.lang = 'ru-RU';
    utter.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  if (activeBook) {
    const ch = chapters[curChapter];
    const bodyHtml = ch?.content_html || `<p>${activeBook.teaser || activeBook.description}</p>`;
    const currentUser = (() => {
      try {
        return JSON.parse(localStorage.getItem('vb_user') || 'null')?.username || 'Гость';
      } catch {
        return 'Гость';
      }
    })();

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        {fishToast && (
          <div className="fixed top-4 right-4 z-50 px-3.5 py-2 rounded-xl border shadow-xl text-xs font-bold flex items-center gap-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            <Fish className="w-4 h-4" /> +1 рыбка Блуму за чтение главы!
          </div>
        )}

        <div className="flex flex-wrap justify-between items-center gap-3">
          <button onClick={onBack} className="px-4 py-2 rounded-xl border text-sm font-semibold" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            ← Назад к полкам
          </button>

          <div className="flex flex-wrap items-center gap-2">
            {chapters.length > 0 && (
              <select
                value={curChapter}
                onChange={(e) => setCurChapter(Number(e.target.value))}
                className="border rounded-xl px-3 py-1.5 text-xs font-semibold"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
              >
                {chapters.map((c, i) => (
                  <option key={c.id} value={i}>{c.title}</option>
                ))}
              </select>
            )}

            <div className="flex items-center border rounded-xl p-1 text-xs" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <button onClick={() => setFontSize((s) => Math.max(14, s - 1))} className="px-2.5 py-0.5 font-bold">A−</button>
              <span className="px-2 opacity-75">{fontSize}px</span>
              <button onClick={() => setFontSize((s) => Math.min(24, s + 1))} className="px-2.5 py-0.5 font-bold">A+</button>
            </div>

            <button
              onClick={() => toggleSpeak(bodyHtml)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold"
              style={isSpeaking ? { backgroundColor: '#dc2626', color: '#fff', borderColor: '#dc2626' } : { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
            >
              {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
            </button>

            <button
              onClick={() => onOpenChat(`book_${activeBook.id}_chat`)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
            >
              <MessageCircle className="w-3.5 h-3.5" /> В клуб
            </button>
          </div>
        </div>

        <article className="rounded-2xl border p-6 md:p-9 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="flex justify-between items-start gap-4 mb-5 pb-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
            <div>
              <h1 className="text-2xl font-bold mb-1">{activeBook.title}</h1>
              <div className="text-sm opacity-75">
                Автор:{' '}
                <button type="button" onClick={() => onOpenProfile(activeBook.author)} className="underline decoration-dotted font-semibold" style={{ color: 'var(--accent)' }}>
                  {activeBook.author}
                </button>{' '}
                • {activeBook.genre} • {(activeBook.chars_count || 0).toLocaleString('ru-RU')} зн.
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/?book=${activeBook.id}`)}
              title="Скопировать ссылку на книгу"
              className="p-2 rounded-xl border opacity-80 hover:opacity-100"
              style={{ borderColor: 'var(--border-color)' }}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          {ch && <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--accent)' }}>{ch.title}</h2>}
          <div
            style={{ fontSize: `${fontSize}px` }}
            className="leading-relaxed space-y-4"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />

          {chapters.length > 1 && (
            <div className="mt-8 pt-6 border-t flex justify-between" style={{ borderColor: 'var(--border-color)' }}>
              <button
                disabled={curChapter === 0}
                onClick={() => setCurChapter(curChapter - 1)}
                className="px-4 py-2 rounded-xl border disabled:opacity-40 text-sm font-semibold"
                style={{ borderColor: 'var(--border-color)' }}
              >
                ← Предыдущая глава
              </button>
              <button
                disabled={curChapter >= chapters.length - 1}
                onClick={() => setCurChapter(curChapter + 1)}
                className="px-4 py-2 rounded-xl disabled:opacity-40 text-sm font-bold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                Следующая глава →
              </button>
            </div>
          )}
        </article>

        <BookComments bookId={activeBook.id} currentUser={currentUser} />
      </div>
    );
  }

const genres = ['Все', ...Array.from(new Set(books.flatMap((b) => (b.genre || '').split(',').map((s) => s.trim()).filter(Boolean))))];
  const q = search.trim().toLowerCase();
  const filtered = books.filter((b) => {
    const matchGenre = selectedGenre === 'Все' || (b.genre || '').toLowerCase().includes(selectedGenre.toLowerCase());
    const matchQuery = !q || b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || (b.description || '').toLowerCase().includes(q);
    return matchGenre && matchQuery;
  });

  const topShelf = [...books].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0)).slice(0, 6);
  const newShelf = [...books].sort((a, b) => b.id - a.id).slice(0, 6);
  const bigShelf = [...books].sort((a, b) => (b.chars_count || 0) - (a.chars_count || 0)).slice(0, 6);

  const renderShelf = (heading: string, subtitle: string, list: Book[], badgeFn?: (b: Book, i: number) => string) => {
    if (!list.length) return null;
    return (
      <div className="space-y-2.5">
        <div className="flex items-baseline justify-between">
          <div>
            <h3 className="font-bold text-base">{heading}</h3>
            <p className="text-xs opacity-65">{subtitle}</p>
          </div>
          <span className="text-xs opacity-60">{list.length} кн.</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
          {list.map((b, idx) => (
            <div
              key={`${heading}_${b.id}`}
              onClick={() => onOpenBook(b)}
              className="rounded-2xl border overflow-hidden cursor-pointer hover:-translate-y-1 transition flex flex-col justify-between"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              <div
                style={{ background: `linear-gradient(155deg, ${b.color || '#e67700'} 0%, #0f172a 90%)` }}
                className="h-40 p-3 flex flex-col justify-between text-white relative"
              >
                {b.cover_url && <img src={b.cover_url} alt={b.title} className="absolute inset-0 w-full h-full object-cover opacity-80" />}
                <div className="relative z-10 flex justify-between items-center gap-1">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/55 truncate max-w-[85px]">{b.genre.split(',')[0]}</span>
                  {badgeFn && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                      {badgeFn(b, idx)}
                    </span>
                  )}
                </div>
                <div className="relative z-10">
                  <div className="text-xs font-bold line-clamp-2 leading-tight">{b.title}</div>
                  <div className="text-[10px] opacity-80 mt-0.5">{(b.chars_count || 0).toLocaleString('ru-RU')} зн.</div>
                </div>
              </div>
              <div className="p-2.5">
                <div className="text-xs font-semibold truncate">{b.title}</div>
                <div className="text-[11px] opacity-70 truncate">{b.author}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск книг по названию, автору или аннотации..."
          className="flex-1 border rounded-xl px-4 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
        />
      </div>

      <div className="flex flex-wrap gap-2">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => setSelectedGenre(g)}
            className="px-3.5 py-1.5 rounded-xl border text-xs font-semibold transition"
            style={selectedGenre === g ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
          >
            {g}
          </button>
        ))}
      </div>

      {selectedGenre === 'Все' && !q ? (
        <div className="space-y-7">
          {renderShelf('Топ книг', 'Самые популярные среди читателей', topShelf, (_b, i) => `#${i + 1}`)}
          {renderShelf('Новинки', 'Свежие истории на платформе', newShelf, () => 'NEW')}
          {renderShelf('Крупные романы', 'Для долгого погружения', bigShelf)}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
          {filtered.map((b) => (
            <div
              key={b.id}
              onClick={() => onOpenBook(b)}
              className="rounded-2xl border overflow-hidden cursor-pointer transition flex flex-col justify-between"
              style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
            >
              <div style={{ background: `linear-gradient(145deg, ${b.color || '#e67700'} 0%, #0f172a 90%)` }} className="h-36 p-5 flex flex-col justify-between text-white">
                <span className="self-start text-[11px] px-2.5 py-0.5 rounded-full bg-black/50 font-medium">{b.genre}</span>
                <h3 className="text-lg font-bold leading-snug">{b.title}</h3>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs opacity-70">Автор: {b.author}</p>
                  <p className="text-sm opacity-85 mt-2 line-clamp-3">{b.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t flex justify-between items-center text-xs opacity-75" style={{ borderColor: 'var(--border-color)' }}>
                  <span>{(b.chars_count || 0).toLocaleString()} зн.</span>
                  <span className="flex items-center gap-1 font-bold" style={{ color: 'var(--accent)' }}>
                    <BookOpen className="w-3.5 h-3.5" /> Читать →
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
