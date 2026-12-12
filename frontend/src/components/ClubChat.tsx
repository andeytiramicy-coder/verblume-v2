import React from 'react';
import type { Book, ChatMsg } from '../types';

interface Props {
  books: Book[];
  roomId: string;
  setRoomId: (id: string) => void;
  messages: ChatMsg[];
  msgInput: string;
  setMsgInput: (v: string) => void;
  onSendMessage: (e: React.FormEvent) => void;
}

export const ClubChat: React.FC<Props> = ({
  books,
  roomId,
  setRoomId,
  messages,
  msgInput,
  setMsgInput,
  onSendMessage,
}) => {
  const rooms = ['general', 'fantasy', 'scifi', ...books.map((b) => `book-${b.id}`)];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 h-[560px]">
      <div className="bg-[#16181d] border border-slate-800 rounded-2xl p-4 space-y-1.5 overflow-y-auto">
        <h3 className="font-bold text-xs text-slate-400 uppercase mb-3">Каналы и клубы</h3>
        {rooms.map((r) => (
          <button
            key={r}
            onClick={() => setRoomId(r)}
            className={`w-full text-left px-3 py-2 rounded-xl text-sm transition ${
              roomId === r ? 'bg-amber-600 text-white font-semibold' : 'hover:bg-slate-800 text-slate-300'
            }`}
          >
            # {r}
          </button>
        ))}
      </div>

      <div className="md:col-span-3 bg-[#16181d] border border-slate-800 rounded-2xl p-4 flex flex-col">
        <div className="pb-3 border-b border-slate-800 font-bold text-amber-400">Комната: #{roomId}</div>
        <div className="flex-1 overflow-y-auto py-4 space-y-2">
          {messages.map((m, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm">
              <div className="text-xs text-amber-400 font-semibold mb-1">{m.sender}</div>
              <div>{m.text}</div>
            </div>
          ))}
        </div>
        <form onSubmit={onSendMessage} className="flex gap-2 pt-3 border-t border-slate-800">
          <input
            value={msgInput}
            onChange={(e) => setMsgInput(e.target.value)}
            placeholder="Сообщение в реальном времени..."
            className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2.5 text-sm"
          />
          <button type="submit" className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 font-semibold text-sm">
            Отправить
          </button>
        </form>
      </div>
    </div>
  );
};
