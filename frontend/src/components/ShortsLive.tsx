import React, { useState, useEffect } from 'react';
import { Send, Heart, MessageCircle, Bookmark, Play, Radio, Video, VideoOff, Eye } from 'lucide-react';
import type { Book } from '../types';

interface Props {
  books: Book[];
  username: string;
  onOpenBook: (book: Book) => void;
  onLikeBook: (bookId: number) => void;
  onOpenChat: (roomId: string) => void;
  onOpenProfile: (author: string) => void;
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

export const ShortsLive: React.FC<Props> = ({
  books,
  username,
  onOpenBook,
  onLikeBook,
  onOpenChat,
  onOpenProfile,
}) => {
  const [subTab, setSubTab] = useState<'shorts' | 'live'>('shorts');
  const [savedIds, setSavedIds] = useState<number[]>(() => {
    try {
      return JSON.parse(localStorage.getItem(`vb_shelf_${username}`) || '[]');
    } catch {
      return [];
    }
  });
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
    setTimeout(() => {
      setFountain((prev) => prev.filter((item) => item.id !== id));
    }, 1600);
  };

  useEffect(() => {
    if (subTab !== 'live') return;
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
  }, [subTab]);

  const toggleShelf = (bookId: number) => {
    const next = savedIds.includes(bookId) ? savedIds.filter((x) => x !== bookId) : [bookId, ...savedIds];
    setSavedIds(next);
    localStorage.setItem(`vb_shelf_${username}`, JSON.stringify(next));
  };

  const sendLiveMsg = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveInput.trim()) return;
    setLiveMsgs((prev) => [...prev, { sender: username || 'Гость', text: liveInput.trim() }]);
    spawnEmoji('❤️');
    setLiveInput('');
  };

{liveMsgs.map((m, i) => (
                <div key={i} className="px-3 py-2 rounded-xl border text-xs" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                  <strong style={{ color: 'var(--accent)' }}>{m.sender}: </strong>
                  <span>{m.text}</span>
                </div>
              ))}
            </div>
            <form onSubmit={sendLiveMsg} className="p-2.5 border-t flex gap-2" style={{ borderColor: 'var(--border-color)' }}>
              <input
                value={liveInput}
                onChange={(e) => setLiveInput(e.target.value)}
                placeholder="Написать в эфир..."
                className="flex-1 border rounded-xl px-3 py-2 text-xs"
                style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
              />
              <button type="submit" className="px-3.5 py-2 rounded-xl" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
