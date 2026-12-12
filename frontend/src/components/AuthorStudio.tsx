import React from 'react';
import { Sparkles, Upload } from 'lucide-react';

interface Props {
  title: string;
  setTitle: (v: string) => void;
  genre: string;
  setGenre: (v: string) => void;
  desc: string;
  setDesc: (v: string) => void;
  teaser: string;
  setTeaser: (v: string) => void;
  chTitle: string;
  setChTitle: (v: string) => void;
  chText: string;
  setChText: (v: string) => void;
  aiLoading: boolean;
  onFileImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAiAssist: () => void;
  onPublish: (e: React.FormEvent) => void;
}

export const AuthorStudio: React.FC<Props> = ({
  title,
  setTitle,
  genre,
  setGenre,
  desc,
  setDesc,
  teaser,
  setTeaser,
  chTitle,
  setChTitle,
  chText,
  setChText,
  aiLoading,
  onFileImport,
  onAiAssist,
  onPublish,
}) => {
  return (
    <form onSubmit={onPublish} className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 space-y-4">
        <h2 className="text-lg font-bold text-slate-100">Параметры книги</h2>
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Название книги"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
        />
        <input
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          placeholder="Жанр"
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
        />
        <textarea
          rows={3}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Аннотация..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
        />
        <textarea
          rows={2}
          value={teaser}
          onChange={(e) => setTeaser(e.target.value)}
          placeholder="Цитата-тизер для шортсов..."
          className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
        />
        <label className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 cursor-pointer text-sm font-medium transition">
          <Upload className="w-4 h-4 text-amber-400" />
          <span>Импорт (.fb2, .docx, .txt)</span>
          <input type="file" accept=".fb2,.docx,.txt,.zip" onChange={onFileImport} className="hidden" />
        </label>
        <button type="submit" className="w-full py-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-white font-bold transition">
          Опубликовать книгу
        </button>
      </div>

      <div className="md:col-span-2 bg-[#16181d] border border-slate-800 rounded-2xl p-5 flex flex-col">
        <div className="flex justify-between items-center gap-3 mb-3">
          <input
            value={chTitle}
            onChange={(e) => setChTitle(e.target.value)}
            placeholder="Название главы"
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 font-semibold text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
          />
          <button
            type="button"
            disabled={aiLoading}
            onClick={onAiAssist}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold disabled:opacity-50 transition"
          >
            <Sparkles className="w-4 h-4" />
            <span>{aiLoading ? 'ИИ пишет...' : 'Продолжить с ИИ'}</span>
          </button>
        </div>
        <textarea
          value={chText}
          onChange={(e) => setChText(e.target.value)}
          placeholder="Текст главы..."
          className="flex-1 min-h-[380px] w-full bg-slate-900 border border-slate-700 rounded-xl p-4 leading-relaxed text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
        />
      </div>
    </form>
  );
};
