import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, X, HelpCircle, Fish, Heart, Sparkles, Compass } from 'lucide-react';

interface BloomState {
  fish: number;
  xp: number;
  hunger: number;
  mood: number;
  hat: string;
}

interface Props {
  currentTab?: string;
  books?: any[];
  onNavigate?: (tab: string) => void;
  onOpenBook?: (book: any) => void;
}

const HATS = [
  { id: 'none', name: 'Без шапочки', minLvl: 1 },
  { id: 'glasses', name: 'Очки читателя', minLvl: 1 },
  { id: 'beret', name: 'Берет писателя', minLvl: 2 },
  { id: 'wizard', name: 'Шляпа мага', minLvl: 3 },
  { id: 'crown', name: 'Корона книголюба', minLvl: 4 },
];

const TOUR_STEPS: { title: string; text: string; goTab?: string }[] = [
  { title: '1. Главная лента и обсуждения', text: 'Здесь публикуются посты читателей, отзывы о книгах и анонсы глав.' },
  { title: '2. Витрина и читалка', text: 'Перейдите во вкладку «Витрина книг», чтобы открыть оглавление и настроить шрифт.', goTab: 'books' },
  { title: '3. Шортсы и LIVE-эфиры', text: 'Вертикальные тизеры книг и вечерние читки с живым чатом и смайликами.', goTab: 'shorts' },
  { title: '4. Студия автора и ИИ', text: 'Пишите главы голосом, импортируйте .fb2/.docx и собирайте сцены с ИИ.', goTab: 'studio' },
];

export const BloomMascot: React.FC<Props> = ({ currentTab = 'feed', books = [], onNavigate, onOpenBook }) => {
  const [open, setOpen] = useState(false);
  const [bubble, setBubble] = useState(true);
  const [subTab, setSubTab] = useState<'chat' | 'care' | 'hats'>('chat');
  const [state, setState] = useState<BloomState>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_bloom_state') || 'null') || { fish: 3, xp: 0, hunger: 80, mood: 85, hat: 'none' };
    } catch {
      return { fish: 3, xp: 0, hunger: 80, mood: 85, hat: 'none' };
    }
  });
  const [laser, setLaser] = useState(false);
  const [laserPos, setLaserPos] = useState({ x: -100, y: -100 });
  const [tourIdx, setTourIdx] = useState<number | null>(null);
  const [msgs, setMsgs] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: 'Мяу! Я Блум — твой ИИ-гид и питомец в Verblume v2. Посоветовать книгу или провести гид по сайту?' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const saveState = (next: BloomState) => {
    setState(next);
    localStorage.setItem('vb_bloom_state', JSON.stringify(next));
  };

  useEffect(() => {
    const sync = () => {
      try {
        const s = JSON.parse(localStorage.getItem('vb_bloom_state') || 'null');
        if (s) setState(s);
      } catch {}
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!laser) return;
    const onMove = (e: MouseEvent) => setLaserPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [laser]);

  const level = Math.floor((state.xp || 0) / 30) + 1;

  const askBloom = async (q: string) => {
    const text = q.trim();
    if (!text) return;
    setSubTab('chat');
    setMsgs((prev) => [...prev, { from: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post('/api/mascot_chat', {
        question: text,
        mode: currentTab === 'studio' ? 'studio' : 'general',
        editor_text: localStorage.getItem('vb_studio_draft') || '',
      });
      setMsgs((prev) => [...prev, { from: 'bot', text: res.data.reply || 'Мяу!' }]);
    } catch {
      setMsgs((prev) => [...prev, { from: 'bot', text: 'Мяу! Сейчас нет связи с GigaChat, но я всё равно рядом!' }]);
    } finally {
      setLoading(false);
    }
  };

  const feedCat = () => {
    if (state.fish <= 0) {
      setMsgs((p) => [...p, { from: 'bot', text: 'Рыбки закончились! Прочитай главу любой книги, чтобы получить +1 рыбку!' }]);
      setSubTab('chat');
      return;
    }
    saveState({
      ...state,
      fish: state.fish - 1,
      hunger: Math.min(100, state.hunger + 25),
      mood: Math.min(100, state.mood + 10),
      xp: state.xp + 10,
    });
  };

  const petCat = () => {
    saveState({ ...state, mood: Math.min(100, state.mood + 15), xp: state.xp + 5 });
  };

  const activeStep = tourIdx !== null ? TOUR_STEPS[tourIdx] : null;

{!open && bubble && (
          <div className="border text-xs px-3 py-2 rounded-2xl shadow-lg flex items-center gap-2 max-w-[240px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
            <span onClick={() => { setBubble(false); setOpen(true); }} className="cursor-pointer">
              Мяу! Нажми на меня для ИИ-помощи или гида по сайту
            </span>
            <button onClick={() => setBubble(false)} className="opacity-60 hover:opacity-100">✕</button>
          </div>
        )}

        <div className="relative">
          <button
            type="button"
            onClick={() => setTourIdx(0)}
            title="Интерактивный гид"
            className="absolute -top-1 -left-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-white shadow z-10"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
          >
            <HelpCircle className="w-3.5 h-3.5" />
          </button>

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
              {state.hat === 'glasses' && (
                <g stroke="#1e293b" strokeWidth="2.5" fill="none">
                  <circle cx="38" cy="50" r="9" />
                  <circle cx="62" cy="50" r="9" />
                  <line x1="47" y1="50" x2="53" y2="50" />
                </g>
              )}
              {state.hat === 'beret' && <ellipse cx="54" cy="24" rx="22" ry="8" fill="#2563eb" />}
              {state.hat === 'wizard' && <polygon points="30,27 50,2 70,27" fill="#7c3aed" />}
              {state.hat === 'crown' && <polygon points="34,26 36,12 44,20 50,10 56,20 64,12 66,26" fill="#fbbf24" />}
            </svg>
          </button>
        </div>
      </div>
    </>
  );
};
