import React from 'react';
import { Book, Chapter } from '../types';

interface Props {
  books: Book[];
  activeBook: Book | null;
  chapters: Chapter[];
  chapterIdx: number;
  onOpenReader: (book: Book) => void;
  onCloseReader: () => void;
  onChangeChapter: (idx: number) => void;
}

export const ShowcaseReader: React.FC<Props> = ({
  books,
  activeBook,
  chapters,
  chapterIdx,
  onOpenReader,
  onCloseReader,
  onChangeChapter,
}) => {
  if (activeBook) {
    return (
      <div className="max-w-3xl mx-auto">
        <button onClick={onCloseReader} className="mb-4 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-sm">
          ← Назад к полкам
        </button>
        <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-8">
          <h1 className="text-2xl font-bold mb-1">{activeBook.title}</h1>
          <p className="text-sm text-slate-400 mb-6">Автор: {activeBook.author}</p>

          {chapters.length > 0 ? (
            <>
              <h2 className="text-lg font-semibold text-amber-400 mb-4">{chapters[chapterIdx]?.title}</h2>
              <div
                className="leading-relaxed text-slate-200 space-y-4"
                dangerouslySetInnerHTML={{ __html: chapters[chapterIdx]?.content_html || '' }}
              />
              <div className="mt-8 pt-6 border-t border-slate-800 flex justify-between">
                <button
                  disabled={chapterIdx === 0}
                  onClick={() => onChangeChapter(chapterIdx - 1)}
                  className="px-4 py-2 rounded-xl bg-slate-800 disabled:opacity-40"
                >
                  ← Предыдущая
                </button>
                <button
                  disabled={chapterIdx >= chapters.length - 1}
                  onClick={() => onChangeChapter(chapterIdx + 1)}
                  className="px-4 py-2 rounded-xl bg-amber-600 disabled:opacity-40"
                >
                  Следующая →
                </button>
              </div>
            </>
          ) : (
            <p className="text-slate-300 leading-relaxed">{activeBook.teaser || activeBook.description}</p>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Полки книг</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {books.map((b) => (
          <div
            key={b.id}
            onClick={() => onOpenReader(b)}
            className="bg-[#16181d] border border-slate-800 hover:border-amber-500 rounded-2xl p-5 cursor-pointer transition flex flex-col justify-between"
          >
            <div>
              <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-400 font-medium">
                {b.genre}
              </span>
              <h3 className="text-lg font-bold mt-3">{b.title}</h3>
              <p className="text-xs text-slate-400 mt-1">Автор: {b.author}</p>
              <p className="text-sm text-slate-300 mt-3 line-clamp-3">{b.description}</p>
            </div>
            <div className="mt-4 pt-3 border-t border-slate-800 flex justify-between text-xs text-slate-400">
              <span>{(b.chars_count || 0).toLocaleString()} зн.</span>
              <span className="text-amber-400 font-semibold">Читать →</span>
            </div>
          </div>
        ))}
        {!books.length && (
          <p className="text-slate-400">Книг пока нет. Перейдите в «Студию», чтобы опубликовать первую!</p>
        )}
      </div>
    </div>
  );
};
