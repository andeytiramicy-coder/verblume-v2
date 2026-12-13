import React from 'react';
import { Fish, Heart, Sparkles } from 'lucide-react';

export const HATS = [
  { id: 'none', name: 'Без шапочки', minLvl: 1 },
  { id: 'glasses', name: 'Очки читателя', minLvl: 1 },
  { id: 'beret', name: 'Берет писателя', minLvl: 2 },
  { id: 'wizard', name: 'Шляпа мага', minLvl: 3 },
  { id: 'crown', name: 'Корона книголюба', minLvl: 4 },
];

export const TOUR_STEPS: { title: string; text: string; goTab?: string }[] = [
  { title: '1. Главная лента', text: 'Посты читателей, отзывы о книгах и анонсы глав.' },
  { title: '2. Витрина и читалка', text: 'Откройте книгу, настройте шрифт и получите +1 рыбку за главу.', goTab: 'books' },
  { title: '3. Шортсы и LIVE', text: 'Тизеры книг и прямые эфиры с чатом и реакциями.', goTab: 'shorts' },
  { title: '4. Студия автора и ИИ', text: 'Голосовая диктовка, импорт и сборка сцен с GigaChat.', goTab: 'studio' },
];

export const BloomTourModal: React.FC<{
  tourIdx: number | null;
  setTourIdx: React.Dispatch<React.SetStateAction<number | null>>;
  onNavigate?: (tab: string) => void;
}> = ({ tourIdx, setTourIdx, onNavigate }) => {
  if (tourIdx === null) return null;
  const step = TOUR_STEPS[tourIdx];
  return (
    <div className="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4">
      <div className="w-full max-w-md rounded-2xl border-2 p-5 shadow-2xl space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--text-main)' }}>
        <div className="flex justify-between items-center text-xs">
          <span className="px-2.5 py-0.5 rounded-full font-bold" style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent)' }}>Гид • {tourIdx + 1}/{TOUR_STEPS.length}</span>
          <button onClick={() => setTourIdx(null)} className="opacity-70 hover:opacity-100">Закрыть ✕</button>
        </div>
        <h3 className="font-bold text-base">{step.title}</h3>
        <p className="text-sm opacity-85">{step.text}</p>
        <div className="flex justify-between pt-2">
          <button type="button" disabled={tourIdx === 0} onClick={() => setTourIdx((i) => Math.max(0, (i || 0) - 1))} className="px-3 py-1.5 rounded-xl border text-xs font-semibold disabled:opacity-40" style={{ borderColor: 'var(--border-color)' }}>← Назад</button>
          <button type="button" onClick={() => { if (step.goTab && onNavigate) onNavigate(step.goTab); if (tourIdx + 1 >= TOUR_STEPS.length) setTourIdx(null); else setTourIdx(tourIdx + 1); }} className="px-4 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            {tourIdx + 1 >= TOUR_STEPS.length ? 'Готово!' : 'Дальше →'}
          </button>
        </div>
      </div>
    </div>
  );
};

export const BloomCareHats: React.FC<{
  subTab: 'care' | 'hats';
  hunger: number;
  mood: number;
  hat: string;
  level: number;
  laser: boolean;
  setLaser: React.Dispatch<React.SetStateAction<boolean>>;
  onFeed: () => void;
  onPet: () => void;
  onSelectHat: (hatId: string) => void;
}> = ({ subTab, hunger, mood, hat, level, laser, setLaser, onFeed, onPet, onSelectHat }) => {
  if (subTab === 'care') {
    return (
      <div className="p-3.5 space-y-3 text-xs" style={{ backgroundColor: 'var(--bg-main)' }}>
        <div><div className="flex justify-between mb-1"><span>Сытость</span><span>{hunger}%</span></div><div className="h-2 rounded-full overflow-hidden bg-slate-800"><div className="h-full" style={{ width: hunger + '%', backgroundColor: 'var(--accent)' }} /></div></div>
        <div><div className="flex justify-between mb-1"><span>Настроение</span><span>{mood}%</span></div><div className="h-2 rounded-full overflow-hidden bg-slate-800"><div className="h-full bg-emerald-500" style={{ width: mood + '%' }} /></div></div>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onFeed} className="py-2 px-2.5 rounded-xl font-bold flex items-center justify-center gap-1" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><Fish className="w-3.5 h-3.5" /> Покормить</button>
          <button type="button" onClick={onPet} className="py-2 px-2.5 rounded-xl border font-bold flex items-center justify-center gap-1" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}><Heart className="w-3.5 h-3.5 text-rose-500" /> Погладить</button>
          <button type="button" onClick={() => setLaser((v) => !v)} className="col-span-2 py-2 px-2.5 rounded-xl border font-bold flex items-center justify-center gap-1" style={{ backgroundColor: laser ? 'rgba(239,68,68,0.2)' : 'var(--bg-card)', borderColor: laser ? '#ef4444' : 'var(--border-color)' }}><Sparkles className="w-3.5 h-3.5 text-red-500" /> {laser ? 'Выключить лазер' : 'Лазерная указка'}</button>
        </div>
      </div>
    );
  }
  return (
    <div className="p-3.5 grid grid-cols-2 gap-2 text-xs" style={{ backgroundColor: 'var(--bg-main)' }}>
      {HATS.map((h) => {
        const unlocked = level >= h.minLvl;
        const active = hat === h.id;
        return (
          <button key={h.id} type="button" disabled={!unlocked} onClick={() => onSelectHat(h.id)} className="p-2 rounded-xl border font-semibold text-left disabled:opacity-45" style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {unlocked ? h.name : h.name + ' (Ур.' + h.minLvl + ')'}
          </button>
        );
      })}
    </div>
  );
};
