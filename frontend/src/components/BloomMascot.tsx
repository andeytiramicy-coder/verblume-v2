import React, { useState } from 'react';
import axios from 'axios';
import { Send, X } from 'lucide-react';

export const BloomMascot: React.FC = () => {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(true);
  const [msgs, setMsgs] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: 'Мяу! Я Блум — твой ИИ-гид по Verblume v2. Посоветовать книгу или помочь с сюжетом?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const askBloom = async (q: string) => {
    const text = q.trim();
    if (!text) return;
    setMsgs((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post('/api/ai/assist', {
        prompt: `Отвечай как дружелюбный котик-помощник Блум на книжной платформе Verblume (кратко, тепло, с лёгким «мяу»): ${text}`,
        context: '',
      });
      setMsgs((prev) => [...prev, { from: 'bot', text: res.data.reply }]);
    } catch {
      setMsgs((prev) => [...prev, { from: 'bot', text: 'Мяу! Сейчас нет связи с ИИ, но я всё равно рядом!' }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-80 bg-[#16181d] border border-amber-500 rounded-2xl shadow-2xl overflow-hidden flex flex-col">
          <div className="bg-slate-900 px-4 py-2.5 flex justify-between items-center border-b border-slate-800">
            <span className="font-bold text-sm text-amber-400">🐾 Блум • AI-помощник</span>
            <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-3 h-56 overflow-y-auto space-y-2 text-xs">
            {msgs.map((m, i) => (
              <div
                key={i}
                className={`px-3 py-2 rounded-xl max-w-[85%] ${
                  m.from === 'user' ? 'ml-auto bg-amber-600 text-white' : 'bg-slate-800 text-slate-200'
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && <div className="text-slate-400 italic">Мур-р... думаю...</div>}
          </div>
          <div className="px-3 pb-2 flex gap-1.5 flex-wrap">
            {['Посоветуй книгу', 'Идея для сюжета'].map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => askBloom(p)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300"
              >
                {p}
              </button>
            ))}
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              askBloom(input);
            }}
            className="p-2 border-t border-slate-800 flex gap-1.5"
          >
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Спроси Блума..."
              className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-3 py-1.5 text-xs"
            />
            <button type="submit" className="p-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      {!open && bubble && (
        <div className="bg-[#16181d] border border-amber-500/70 text-xs text-slate-200 px-3 py-2 rounded-2xl shadow-lg flex items-center gap-2 max-w-[230px]">
          <span onClick={() => { setBubble(false); setOpen(true); }} className="cursor-pointer">
            Мяу! Нажми на меня, если нужна помощь с книгой или текстом 🐾
          </span>
          <button onClick={() => setBubble(false)} className="text-slate-500 hover:text-white">✕</button>
        </div>
      )}

      <button
        onClick={() => { setBubble(false); setOpen(!open); }}
        title="Помощник Блум"
        className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-700 p-1.5 shadow-xl hover:scale-105 transition flex items-center justify-center border-2 border-amber-300"
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <polygon points="22,42 15,12 42,28" fill="#fb923c" />
          <polygon points="78,42 85,12 58,28" fill="#fb923c" />
          <circle cx="50" cy="54" r="32" fill="#f97316" />
          <circle cx="38" cy="50" r="7" fill="#fff" />
          <circle cx="38" cy="50" r="4" fill="#10b981" />
          <circle cx="62" cy="50" r="7" fill="#fff" />
          <circle cx="62" cy="50" r="4" fill="#10b981" />
          <polygon points="46,59 54,59 50,63" fill="#fda4af" />
          <path d="M43 66 Q50 71 50 64 Q50 71 57 66" fill="none" stroke="#451a03" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
    </div>
  );
};
