import React, { useState, useEffect } from 'react';
import { Send, Video, VideoOff, Eye } from 'lucide-react';

interface Props {
  username: string;
}

const LIVE_LINES = [
  '«Монитор мигнул янтарным светом, и кружка остывшего кофе плавно оторвалась от стола...»',
  '«На экране высветилось сообщение: Ты открыл консоль администратора. У тебя есть 24 часа.»',
  '«Счётчик Гейгера молчал, но стрелка старого компаса бешено вращалась по кругу...»',
  '«Линии на пергаменте пульсировали тёплым золотом, словно чернила помнили руку мастера.»',
];

const DEMO_CHAT = [
  { user: 'Кира_Читает', text: 'Ого, атмосфера просто мурашки!' },
  { user: 'Дмитрий_К', text: 'Когда выйдет следующая глава?' },
  { user: 'Елена Соколова', text: 'Очень крутой голос и подача!' },
  { user: 'Сталкер_77', text: 'Ждём продолжение про консоль мира' },
];

export const LiveStreamPanel: React.FC<Props> = ({ username }) => {
  const [liveMsgs, setLiveMsgs] = useState<{ sender: string; text: string }[]>([
    { sender: 'Блум (Ведущий)', text: 'Мяу! Добро пожаловать на вечернюю читку! Жмите на реакции внизу!' },
  ]);
  const [liveInput, setLiveInput] = useState('');
  const [fountain, setFountain] = useState<{ id: number; emoji: string; left: number }[]>([]);
  const [speechIdx, setSpeechIdx] = useState(0);
  const [viewers, setViewers] = useState(128);
  const [camActive, setCamActive] = useState(false);

  const spawnEmoji = (emoji: string) => {
    const id = Date.now() + Math.random();
    const left = 12 + Math.floor(Math.random() * 76);
    setFountain((prev) => [...prev.slice(-18), { id, emoji, left }]);
    setTimeout(() => setFountain((prev) => prev.filter((item) => item.id !== id)), 1600);
  };

  useEffect(() => {
    let step = 0;
    const t = setInterval(() => {
      setSpeechIdx((s) => (s + 1) % LIVE_LINES.length);
      const bot = DEMO_CHAT[step % DEMO_CHAT.length];
      setLiveMsgs((prev) => [...prev.slice(-40), { sender: bot.user, text: bot.text }]);
      spawnEmoji(['❤️', '🔥', '👏', '📚'][step % 4]);
      setViewers(124 + Math.floor(Math.random() * 19));
      step++;
    }, 3500);
    return () => clearInterval(t);
  }, []);

  const sendLiveMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveInput.trim()) return;
    setLiveMsgs((prev) => [...prev, { sender: username || 'Гость', text: liveInput.trim() }]);
    spawnEmoji('❤️');
    setLiveInput('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <div className="lg:col-span-2 rounded-2xl border overflow-hidden flex flex-col" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="relative h-96 bg-gradient-to-b from-amber-950/60 to-[#0d0e11] flex flex-col items-center justify-center p-6 overflow-hidden">
          <div className="absolute top-3 left-3 right-3 flex justify-between items-center z-10">
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-1 rounded-full bg-red-600 text-white text-xs font-bold animate-pulse">LIVE</span>
              <span className="px-2.5 py-1 rounded-lg bg-black/60 text-white text-xs flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {viewers}</span>
            </div>
            <button type="button" onClick={() => setCamActive((v) => !v)} className="px-3 py-1 rounded-xl bg-black/60 border border-white/20 text-white text-xs font-semibold flex items-center gap-1.5">
              {camActive ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
              <span>{camActive ? 'Вернуть Блума' : 'Моя камера'}</span>
            </button>
          </div>
          <div className="text-center space-y-4 z-10">
            <div className="w-28 h-28 mx-auto rounded-full bg-gradient-to-br from-amber-500 to-orange-700 p-2 border-2 border-amber-300 shadow-2xl animate-bounce">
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
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-black/75 border text-sm text-white max-w-md mx-auto" style={{ borderColor: 'var(--accent)' }}>{LIVE_LINES[speechIdx]}</div>
          </div>
          <div className="pointer-events-none absolute inset-0">
            {fountain.map((item) => (
              <span key={item.id} className="absolute bottom-4 text-3xl animate-bounce" style={{ left: item.left + '%' }}>{item.emoji}</span>
            ))}
          </div>
        </div>
        <div className="p-4 border-t flex flex-wrap items-center justify-between gap-3" style={{ borderColor: 'var(--border-color)' }}>
          <div><div className="font-bold text-sm">Вечерняя читка: «Код Архитектора»</div><div className="text-xs opacity-70">Нажимайте на реакции, чтобы поддержать ведущего</div></div>
          <div className="flex flex-wrap gap-1.5">
            {['❤️', '🔥', '👏', '😱', '😂', '📚', '💎', '🐾'].map((em) => (
              <button key={em} type="button" onClick={() => spawnEmoji(em)} className="text-xl px-2.5 py-1 rounded-xl border hover:scale-110 transition" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{em}</button>
            ))}
          </div>
        </div>
      </div>
      <div className="rounded-2xl border flex flex-col h-[500px] overflow-hidden" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="px-4 py-3 border-b font-bold text-sm" style={{ backgroundColor: 'var(--bg-hover)', borderColor: 'var(--border-color)' }}>Чат трансляции</div>
        <div className="flex-1 overflow-y-auto p-3 space-y-2" style={{ backgroundColor: 'var(--bg-main)' }}>
          {liveMsgs.map((m, i) => (
            <div key={i} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              <strong style={{ color: 'var(--accent)' }}>{m.sender}: </strong><span>{m.text}</span>
            </div>
          ))}
        </div>
        <form onSubmit={sendLiveMsg} className="p-2.5 border-t flex gap-2" style={{ borderColor: 'var(--border-color)' }}>
          <input value={liveInput} onChange={(e) => setLiveInput(e.target.value)} placeholder="Написать в эфир..." className="flex-1 border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
          <button type="submit" className="px-3.5 py-2 rounded-xl" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Send className="w-4 h-4" /></button>
        </form>
      </div>
    </div>
  );
};
