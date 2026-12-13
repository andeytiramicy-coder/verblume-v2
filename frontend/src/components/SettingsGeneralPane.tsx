import React, { useState } from 'react';
import { Bell, Type, Cat, Shield, Check } from 'lucide-react';

export interface AppPrefs {
  fontFamily: 'serif' | 'sans' | 'mono';
  defaultFontSize: number;
  soundEnabled: boolean;
  notifyChapters: boolean;
  hideSpoilers: boolean;
  showBloom: boolean;
  autoPlayShorts: boolean;
}

const DEFAULT_PREFS: AppPrefs = {
  fontFamily: 'serif',
  defaultFontSize: 17,
  soundEnabled: true,
  notifyChapters: true,
  hideSpoilers: true,
  showBloom: true,
  autoPlayShorts: true,
};

export const SettingsGeneralPane: React.FC<{ onPrefsChange?: (p: AppPrefs) => void }> = ({ onPrefsChange }) => {
  const [prefs, setPrefs] = useState<AppPrefs>(() => {
    try { return { ...DEFAULT_PREFS, ...JSON.parse(localStorage.getItem('vb_prefs') || 'null') }; } catch { return DEFAULT_PREFS; }
  });
  const [savedToast, setSavedToast] = useState(false);

  const update = (patch: Partial<AppPrefs>) => {
    const next = { ...prefs, ...patch };
    setPrefs(next);
    localStorage.setItem('vb_prefs', JSON.stringify(next));
    document.documentElement.style.setProperty('--reader-font', next.fontFamily === 'mono' ? 'monospace' : next.fontFamily === 'sans' ? 'Inter, sans-serif' : 'Lora, Georgia, serif');
    onPrefsChange?.(next);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const toggles: [keyof AppPrefs, string, string][] = [
    ['notifyChapters', 'Уведомления о новых главах', 'Оповещать при выходе глав у любимых авторов'],
    ['soundEnabled', 'Звуковые эффекты чата и Блума', 'Мягкий звук при получении сообщений'],
    ['hideSpoilers', 'Скрывать спойлеры по умолчанию', 'Прятать сюжетные повороты под спойлер-плашку'],
    ['autoPlayShorts', 'Автозапуск видео в Шортсах', 'Отключите для экономии трафика'],
    ['showBloom', 'Показывать помощника Блума', 'Интерактивный котик и ИИ-гид в углу экрана'],
  ];

  return (
    <div className="space-y-5">
      {savedToast && (
        <div className="fixed top-4 right-4 z-50 px-3.5 py-2 rounded-xl border text-xs font-bold flex items-center gap-1.5 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          <Check className="w-4 h-4" /> Настройки сохранены
        </div>
      )}

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2 font-bold text-base">
          <Type className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Читалка и типографика</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Шрифт книги</div>
            <div className="flex gap-1.5">
              {([['serif', 'Lora (книжный)'], ['sans', 'Inter'], ['mono', 'Mono']] as const).map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => update({ fontFamily: id })} className="px-3 py-1.5 rounded-xl border font-bold" style={prefs.fontFamily === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{lbl}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Размер шрифта по умолчанию: {prefs.defaultFontSize}px</div>
            <input type="range" min={14} max={24} value={prefs.defaultFontSize} onChange={(e) => update({ defaultFontSize: Number(e.target.value) })} className="w-full accent-amber-500" />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2 font-bold text-base">
          <Bell className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Уведомления, приватность и Блум</span>
        </div>
        {toggles.map(([key, title, desc]) => (
          <label key={key} className="flex items-center justify-between gap-3 p-3 rounded-xl border cursor-pointer" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <div>
              <div className="text-xs font-bold flex items-center gap-1.5">{key === 'showBloom' && <Cat className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}{key === 'hideSpoilers' && <Shield className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}{title}</div>
              <div className="text-[11px] opacity-65">{desc}</div>
            </div>
            <input type="checkbox" checked={Boolean(prefs[key])} onChange={(e) => update({ [key]: e.target.checked })} className="w-4 h-4 accent-amber-500" />
          </label>
        ))}
      </div>
    </div>
  );
};
