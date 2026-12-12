import React from 'react';
import { Send } from 'lucide-react';
import type { Book, ChatMsg } from '../types';

interface Props {
  books: Book[];
  messages: ChatMsg[];
  msgInput: string;
  setMsgInput: (v: string) => void;
  liveReactions: { id: number; emoji: string }[];
  onSendMessage: (e: React.FormEvent) => void;
  onSendEmoji: (emoji: string) => void;
  onReadBook: (book: Book) => void;
}

export const ShortsLive: React.FC<Props> = ({
  books,
  messages,
  msgInput,
  setMsgInput,
  liveReactions,
  onSendMessage,
  onSendEmoji,
  onReadBook,
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-4">
        <h2 className="text-xl font-bold">Книжные тизеры</h2>
        {books.map((b) => (
          <div
            key={b.id}
            className="bg-gradient-to-br from-amber-900/40 to-slate-900 border border-slate-800 rounded-2xl p-6"
          >
            <span className="text-xs text-amber-400 font-semibold">{b.genre}</span>
            <blockquote className="text-lg italic my-4 text-slate-100">«{b.teaser}»</blockquote>
            <div className="flex justify-between items-center">
              <div>
                <div className="font-bold">{b.title}</div>
                <div className="text-xs text-slate-400">{b.author}</div>
              </div>
              <button
                onClick={() => onReadBook(b)}
                className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-sm font-semibold"
              >
                Читать
              </button>
            </div>
          </div>
        ))}
        {!books.length && <p className="text-slate-400 text-sm">Тизеры появятся после публикации книг.</p>}
      </div>

      <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-5 flex flex-col h-[520px] relative overflow-hidden">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <span className="px-2.5 py-1 rounded-full bg-red-600 text-xs font-bold animate-pulse">● LIVE ЭФИР</span>
          <div className="flex gap-2">
            {['❤️', '🔥', '👏', '📚'].map((em) => (
              <button key={em} onClick={() => onSendEmoji(em)} className="text-lg hover:scale-125 transition">
                {em}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto py-3 space-y-2">
          {messages.map((m, idx) => (
            <div key={idx} className="text-sm bg-slate-900/80 px-3 py-2 rounded-xl">
              <strong className="text-amber-400">{m.sender}: </strong>
              <span>{m.text}</span>
            </div>
          ))}
        </div>

        <form onSubmit={onSendMessage} className="flex gap-2 pt-2 border-t border-slate-800">
          <input
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Написать в прямой эфир..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500">
            <Send className="w-4 h-4" />
          </button>
        </form>

        <div className="pointer-events-none absolute inset-0">
          {liveReactions.map((r) => (
            <span key={r.id} className="absolute bottom-16 right-8 text-3xl animate-bounce">
              {r.emoji}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};
