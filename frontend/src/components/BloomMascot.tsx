import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, X, HelpCircle, Compass } from 'lucide-react';
import { BloomCatSvg } from './BloomCatSvg';
import { BloomTourModal, BloomCareHats } from './BloomPanels';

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
    { from: 'bot', text: 'Мяу! Я Блум — твой ИИ-гид и питомец в Verblume v2.' },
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
      setMsgs((p) => [...p, { from: 'bot', text: 'Рыбки закончились! Прочитай главу книги, чтобы получить +1 рыбку!' }]);
      setSubTab('chat');
      return;
    }
    saveState({ ...state, fish: state.fish - 1, hunger: Math.min(100, state.hunger + 25), mood: Math.min(100, state.mood + 10), xp: state.xp + 10 });
  };

  const petCat = () => saveState({ ...state, mood: Math.min(100, state.mood + 15), xp: state.xp + 5 });

  return (
    <>
      {laser && <div className="fixed w-3.5 h-3.5 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444] pointer-events-none z-50" style={{ left: laserPos.x - 7, top: laserPos.y - 7 }} />}
      <BloomTourModal tourIdx={tourIdx} setTourIdx={setTourIdx} onNavigate={onNavigate} />

      <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2">
        {open && (
          <div className="w-80 rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
            <div className="px-3.5 py-2.5 flex justify-between items-center border-b" style={{ backgroundColor: 'var(--bg-hover)', borderColor: 'var(--border-color)' }}>
              <div><div className="font-bold text-xs" style={{ color: 'var(--accent)' }}>Блум • Ур. {level}</div><div className="text-[11px] opacity-75">Рыбки: <strong>{state.fish}</strong></div></div>
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={() => { setOpen(false); setTourIdx(0); }} className="px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}><Compass className="w-3 h-3" /> Гид</button>
                <button onClick={() => setOpen(false)} className="p-1 opacity-75 hover:opacity-100"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 border-b text-xs font-semibold" style={{ borderColor: 'var(--border-color)' }}>
              {([['chat', 'Чат и ИИ'], ['care', 'Уход'], ['hats', 'Гардероб']] as const).map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => setSubTab(id)} className="py-2" style={subTab === id ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' } : { opacity: 0.7 }}>{lbl}</button>
              ))}
            </div>
            {subTab === 'chat' ? (
              <>
                <div className="p-3 h-52 overflow-y-auto space-y-2 text-xs" style={{ backgroundColor: 'var(--bg-main)' }}>
                  {msgs.map((m, i) => (
                    <div key={i} className="px-3 py-2 rounded-xl max-w-[85%]" style={m.from === 'user' ? { marginLeft: 'auto', backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>{m.text}</div>
                  ))}
                  {loading && <div className="opacity-60 italic">Мур-р... думаю...</div>}
                </div>
                <div className="px-2.5 py-1.5 flex gap-1.5 flex-wrap border-t" style={{ borderColor: 'var(--border-color)' }}>
                  {['Посоветуй книгу', 'Идея для сюжета'].map((p) => (
                    <button key={p} type="button" onClick={() => askBloom(p)} className="text-[11px] px-2.5 py-1 rounded-full border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{p}</button>
                  ))}
                  {books.length > 0 && onOpenBook && (
                    <button type="button" onClick={() => onOpenBook(books[0])} className="text-[11px] px-2.5 py-1 rounded-full border" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Новинка</button>
                  )}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); askBloom(input); }} className="p-2 border-t flex gap-1.5" style={{ borderColor: 'var(--border-color)' }}>
                  <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Спроси Блума..." className="flex-1 border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
                  <button type="submit" className="p-2 rounded-xl" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Send className="w-3.5 h-3.5" /></button>
                </form>
              </>
            ) : (
              <BloomCareHats subTab={subTab} hunger={state.hunger} mood={state.mood} hat={state.hat} level={level} laser={laser} setLaser={setLaser} onFeed={feedCat} onPet={petCat} onSelectHat={(hat) => saveState({ ...state, hat })} />
            )}
          </div>
        )}
        {!open && bubble && (
          <div className="border text-xs px-3 py-2 rounded-2xl shadow-lg flex items-center gap-2 max-w-[240px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
            <span onClick={() => { setBubble(false); setOpen(true); }} className="cursor-pointer">Мяу! Нажми на меня для ИИ-помощи или гида</span>
            <button onClick={() => setBubble(false)} className="opacity-60 hover:opacity-100">✕</button>
          </div>
        )}
        <div className="relative">
          <button type="button" onClick={() => setTourIdx(0)} title="Интерактивный гид" className="absolute -top-1 -left-1 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold border border-white shadow z-10" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><HelpCircle className="w-3.5 h-3.5" /></button>
          <button onClick={() => { setBubble(false); setOpen(!open); }} title="Помощник Блум" className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-500 to-orange-700 p-1.5 shadow-xl hover:scale-105 transition flex items-center justify-center border-2 border-amber-300">
            <BloomCatSvg hat={state.hat} />
          </button>
        </div>
      </div>
    </>
  );
};
