import React, { useState, useEffect } from 'react';
import { Volume2, Square, Heart } from 'lucide-react';
import type { Book, Chapter } from '../types';
import { BookComments } from './BookComments';

interface Props {
  books: Book[];
  activeBook: Book | null;
  chapters: Chapter[];
  chapterIdx: number;
  currentUser?: string;
  onOpenReader: (book: Book) => void;
  onCloseReader: () => void;
  onChangeChapter: (idx: number) => void;
  onLikeBook?: (bookId: number) => void;
}

export const ShowcaseReader: React.FC<Props> = ({
  books,
  activeBook,
  chapters,
  chapterIdx,
  currentUser,
  onOpenReader,
  onCloseReader,
  onChangeChapter,
  onLikeBook,
}) => {
  const [selectedGenre, setSelectedGenre] = useState('Все');
  const [fontSize, setFontSize] = useState(17);
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  }, [activeBook, chapterIdx]);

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
    const ch = chapters[chapterIdx];
    const bodyHtml = ch?.content_html || `<p>${activeBook.teaser || activeBook.description}</p>`;

    return (
      <div className="max-w-3xl mx-auto">
        <div className="flex flex-wrap justify-between items-center gap-3 mb-4">
          <button onClick={onCloseReader} className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-sm font-medium">
            ← Назад к полкам
          </button>

          <div className="flex items-center gap-2">
            <div className="flex items-center bg-slate-800 text-white rounded-xl p-1 text-xs">
              <button onClick={() => setFontSize((s) => Math.max(14, s - 1))} className="px-2.5 py-1 hover:text-amber-400">
                A−
              </button>
              <span className="px-2 text-slate-300">{fontSize}px</span>
              <button onClick={() => setFontSize((s) => Math.min(24, s + 1))} className="px-2.5 py-1 hover:text-amber-400">
                A+
              </button>
            </div>

            <button
              onClick={() => toggleSpeak(bodyHtml)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                isSpeaking ? 'bg-red-600 text-white' : 'bg-amber-600/20 border border-amber-500 text-amber-300'
              }`}
            >
              {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
              <span>{isSpeaking ? 'Стоп' : 'Слушать главу'}</span>
            </button>
          </div>
        </div>

        <article className="bg-[#16181d] border border-slate-800 rounded-2xl p-8">
          <h1 className="text-2xl font-bold mb-1">{activeBook.title}</h1>
          <p className="text-sm text-slate-400 mb-6">Автор: {activeBook.author} • {activeBook.genre}</p>

          {ch && <h2 className="text-lg font-semibold text-amber-400 mb-4">{ch.title}</h2>}
          <div
            style={{ fontSize: `${fontSize}px` }}
            className="leading-relaxed text-slate-200 space-y-4"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />

          {chapters.length > 1 && (
            <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between">
              <button
                disabled={chapterIdx === 0}
                onClick={() => onChangeChapter(chapterIdx - 1)}
                className="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-40 text-sm"
              >
                ← Предыдущая
              </button>
              <button
                disabled={chapterIdx >= chapters.length - 1}
                onClick={() => onChangeChapter(chapterIdx + 1)}
                className="px-4 py-2 rounded-xl bg-amber-600 disabled:opacity-40 text-sm"
              >
                Следующая →
              </button>
            </div>
          )}
        </article>

        <BookComments bookId={activeBook.id} currentUser={currentUser} />
      </div>
    );
  }

  const genres = ['Все', ...Array.from(new Set(books.map((b) => b.genre)))];
  const visibleBooks = selectedGenre === 'Все' ? books : books.filter((b) => b.genre === selectedGenre);

  return (
    <div>
      <div className="flex flex-wrap gap-2 mb-6">
        {genres.map((g) => (
          <button
            key={g}
            onClick={() => setSelectedGenre(g)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
              selectedGenre === g ? 'bg-amber-600 text-white' : 'bg-[#16181d] border border-slate-800 text-slate-400 hover:border-slate-600'
            }`}
          >
            {g}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {visibleBooks.map((b) => (
          <div
            key={b.id}
            onClick={() => onOpenReader(b)}
            className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl overflow-hidden cursor-pointer transition flex flex-col justify-between group"
          >
            <div
              style={{ background: `linear-gradient(145deg, ${b.color || '#e67700'} 0%, #0f172a 90%)` }}
              className="h-36 p-5 flex flex-col justify-between relative"
            >
              <span className="self-start text-[11px] px-2.5 py-0.5 rounded-full bg-black/50 text-white font-medium">
                {b.genre}
              </span>
              <h3 className="text-lg font-bold text-white leading-snug group-hover:text-amber-300 transition">
                {b.title}
              </h3>
            </div>

            <div className="p-5 flex-1 flex flex-col justify-between">
              <div>
                <p className="text-xs text-slate-400">Автор: {b.author}</p>
                <p className="text-sm text-slate-300 mt-2.5 line-clamp-3">{b.description}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between items-center text-xs text-slate-400">
                <span>{(b.chars_count || 0).toLocaleString()} зн.</span>
                <div className="flex items-center gap-3">
                  {onLikeBook && (
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onLikeBook(b.id); }}
                      className="flex items-center gap-1 hover:text-rose-400"
                    >
                      <Heart className="w-3.5 h-3.5" /> {b.likes_count || 0}
                    </button>
                  )}
                  <span className="text-amber-400 font-semibold">Читать →</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
