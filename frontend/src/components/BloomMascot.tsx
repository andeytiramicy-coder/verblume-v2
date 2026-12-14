import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Send, X, HelpCircle, Compass } from 'lucide-react';
import { BloomCatSvg } from './BloomCatSvg';
import { BloomCareHats } from './BloomPanels';
import { BloomTourOverlay } from './BloomTourOverlay';
import { BLOOM_TOURS } from '../data/bloomTours';

interface BloomState { fish: number; xp: number; hunger: number; mood: number; hat: string; }
interface Props { currentTab?: string; books?: any[]; onNavigate?: (tab: string) => void; onOpenBook?: (book: any) => void; }

export const BloomMascot: React.FC<Props> = ({ currentTab = 'feed', books = [], onOpenBook }) => {
  const [bloomPrefs, setBloomPrefs] = useState(() => {
    try {
      const p = JSON.parse(localStorage.getItem('vb_prefs') || 'null') || {};
      return { showBloom: p.showBloom !== false, bloomNotifications: p.bloomNotifications !== false, bloomCaptions: p.bloomCaptions !== false };
    } catch {
      return { showBloom: true, bloomNotifications: true, bloomCaptions: true };
    }
  });

  useEffect(() => {
    const syncPrefs = () => {
      try {
        const p = JSON.parse(localStorage.getItem('vb_prefs') || 'null') || {};
        setBloomPrefs({ showBloom: p.showBloom !== false, bloomNotifications: p.bloomNotifications !== false, bloomCaptions: p.bloomCaptions !== false });
      } catch {}
    };
    window.addEventListener('vb_prefs_updated', syncPrefs);
    window.addEventListener('storage', syncPrefs);
    return () => {
      window.removeEventListener('vb_prefs_updated', syncPrefs);
      window.removeEventListener('storage', syncPrefs);
    };
  }, []);

  const [open, setOpen] = useState(false);
  const [subTab, setSubTab] = useState<'chat' | 'care' | 'hats'>('chat');
  const [state, setState] = useState<BloomState>(() => {
    try { return JSON.parse(localStorage.getItem('vb_bloom_state') || 'null') || { fish: 3, xp: 0, hunger: 80, mood: 85, hat: 'none' }; }
    catch { return { fish: 3, xp: 0, hunger: 80, mood: 85, hat: 'none' }; }
  });
  const [laser, setLaser] = useState(false);
  const [laserPos, setLaserPos] = useState({ x: -100, y: -100 });
  const [tourTab, setTourTab] = useState<string | null>(null);
  const [promptTab, setPromptTab] = useState<string | null>(null);
  const [msgs, setMsgs] = useState<{ from: 'bot' | 'user'; text: string }[]>([
    { from: 'bot', text: 'Мяу! Я Блум — твой ИИ-гид и питомец в Verblume.' },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const saveState = (next: BloomState) => { setState(next); localStorage.setItem('vb_bloom_state', JSON.stringify(next)); };

  useEffect(() => {
    const key = currentTab === 'books' ? 'library' : currentTab;
    if (BLOOM_TOURS[key] && !localStorage.getItem('vb_tour_seen_' + key)) {
      setPromptTab(key);
    } else {
      setPromptTab(null);
    }
  }, [currentTab]);

  useEffect(() => {
    if (!laser) return;
    const onMove = (e: MouseEvent) => setLaserPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [laser]);

  const startTour = (tabKey: string) => {
    localStorage.setItem('vb_tour_seen_' + tabKey, '1');
    setPromptTab(null);
    setOpen(false);
    setTourTab(tabKey);
  };

  const dismissPrompt = (tabKey: string) => {
    localStorage.setItem('vb_tour_seen_' + tabKey, '1');
    setPromptTab(null);
  };

  const askBloom = async (q: string) => {
    const text = q.trim();
    if (!text) return;
    setSubTab('chat');
    setMsgs((p) => [...p, { from: 'user', text }]);
    setInput('');
    setLoading(true);
    try {
      const res = await axios.post('/api/mascot_chat', { question: text, mode: currentTab === 'more' ? 'studio' : 'general', editor_text: localStorage.getItem('vb_studio_draft') || '' });
      setMsgs((p) => [...p, { from: 'bot', text: res.data.reply || 'Мяу!' }]);
    } catch { setMsgs((p) => [...p, { from: 'bot', text: 'Мяу! Сейчас нет связи с ИИ, но я рядом!' }]); } finally { setLoading(false); }
  };

  if (!bloomPrefs.showBloom) return null;

  const activeKey = currentTab === 'books' ? 'library' : currentTab;
  const activeTour = tourTab ? BLOOM_TOURS[tourTab] : null;
  const promptTour = bloomPrefs.bloomNotifications && promptTab ? BLOOM_TOURS[promptTab] : null;
  const level = Math.floor((state.xp || 0) / 30) + 1;

  return (
    <>
      {laser && <div className="fixed w-3.5 h-3.5 rounded-full bg-red-500 shadow-[0_0_12px_#ef4444] pointer-events-none z-50" style={{ left: laserPos.x - 7, top: laserPos.y - 7 }} />}
      {activeTour && <BloomTourOverlay tabTitle={activeTour.tabTitle} steps={activeTour.steps} onClose={() => setTourTab(null)} />}
      <div className="fixed bottom-20 md:bottom-5 right-4 md:right-5 z-40 flex flex-col items-end gap-2">
        {open && (
          <div className="w-80 rounded-2xl border-2 shadow-2xl overflow-hidden flex flex-col" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
            <div className="px-3.5 py-2.5 flex justify-between items-center border-b" style={{ backgroundColor: 'var(--bg-hover)', borderColor: 'var(--border-color)' }}>
              <div><div className="font-bold text-xs" style={{ color: 'var(--accent)' }}>Блум • Ур. {level}</div><div className="text-[11px] opacity-75">Рыбки: <strong>{state.fish}</strong></div></div>
              <div className="flex items-center gap-1.5">
                {BLOOM_TOURS[activeKey] && <button type="button" onClick={() => startTour(activeKey)} className="px-2 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}><Compass className="w-3 h-3" /> Гайд</button>}
                <button type="button" onClick={() => setOpen(false)} className="p-1 opacity-75 hover:opacity-100"><X className="w-4 h-4" /></button>
              </div>
            </div>
            <div className="grid grid-cols-3 border-b text-xs font-semibold" style={{ borderColor: 'var(--border-color)' }}>
              {([['chat', 'Чат и ИИ'], ['care', 'Уход'], ['hats', 'Гардероб']] as const).map(([id, lbl]) => <button key={id} type="button" onClick={() => setSubTab(id)} className="py-2" style={subTab === id ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' } : { opacity: 0.7 }}>{lbl}</button>)}
            </div>
            {subTab === 'chat' ? (
              <>
                <div className="p-3 h-48 overflow-y-auto space-y-2 text-xs" style={{ backgroundColor: 'var(--bg-main)' }}>
                  {msgs.map((m, i) => <div key={i} className="px-3 py-2 rounded-xl max-w-[85%]" style={m.from === 'user' ? { marginLeft: 'auto', backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { backgroundColor: 'var(--bg-card)', border: '1px solid var(--border-color)' }}>{m.text}</div>)}
                  {loading && <div className="opacity-60 italic">Мур-р... думаю...</div>}
                </div>
                <div className="px-2.5 py-1.5 flex gap-1.5 flex-wrap border-t" style={{ borderColor: 'var(--border-color)' }}>
                  {['Посоветуй книгу', 'Идея для сюжета'].map((p) => <button key={p} type="button" onClick={() => askBloom(p)} className="text-[11px] px-2.5 py-1 rounded-full border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{p}</button>)}
                  {books.length > 0 && onOpenBook && <button type="button" onClick={() => onOpenBook(books[0])} className="text-[11px] px-2.5 py-1 rounded-full border" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>Новинка</button>}
                </div>
                <form onSubmit={(e) => { e.preventDefault(); askBloom(input); }} className="p-2 border-t flex gap-1.5" style={{ borderColor: 'var(--border-color)' }}>
                  <input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Спроси Блума..." className="flex-1 border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
                  <button type="submit" className="p-2 rounded-xl" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Send className="w-3.5 h-3.5" /></button>
                </form>
              </>
            ) : <BloomCareHats subTab={subTab} hunger={state.hunger} mood={state.mood} hat={state.hat} level={level} laser={laser} setLaser={setLaser} onFeed={() => state.fish > 0 && saveState({ ...state, fish: state.fish - 1, hunger: Math.min(100, state.hunger + 25), mood: Math.min(100, state.mood + 10), xp: state.xp + 10 })} onPet={() => saveState({ ...state, mood: Math.min(100, state.mood + 15), xp: state.xp + 5 })} onSelectHat={(hat) => saveState({ ...state, hat })} />}
          </div>
        )}
        {!open && promptTour && promptTab && (
          <div className="border-2 text-xs p-3 rounded-2xl shadow-xl space-y-2 max-w-[265px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
            <div className="font-bold">Мяу! Вы впервые в разделе «{promptTour.tabTitle}». Провести быстрый гайд по блокам?</div>
            <div className="flex gap-2">
              <button type="button" onClick={() => startTour(promptTab)} className="flex-1 py-1.5 rounded-xl font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Да, покажи!</button>
              <button type="button" onClick={() => dismissPrompt(promptTab)} className="px-3 py-1.5 rounded-xl border font-semibold opacity-80" style={{ borderColor: 'var(--border-color)' }}>Позже</button>
            </div>
          </div>
        )}
        <button type="button" onClick={() => setOpen((o) => !o)} className="w-16 h-16 rounded-full border-2 shadow-xl flex items-center justify-center relative hover:scale-105 transition" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)' }}>
          <BloomCatSvg hat={state.hat} mood={state.mood} /><span className="absolute -top-1 -left-1 w-5 h-5 rounded-full flex items-center justify-center shadow" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><HelpCircle className="w-3.5 h-3.5" /></span>
        </button>
      </div>
    </>
  );
};
