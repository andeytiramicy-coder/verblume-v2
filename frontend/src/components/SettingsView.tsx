import React from 'react';
import { Palette, RotateCcw } from 'lucide-react';
import { THEME_PRESETS, type ThemePresetId } from '../themeEngine';
import { SettingsGeneralPane, type AppPrefs } from './SettingsGeneralPane';

interface Props {
  theme: ThemePresetId;
  customBase: 'dark' | 'light';
  customAccent: string;
  onSelectTheme: (t: ThemePresetId) => void;
  onChangeCustom: (base: 'dark' | 'light', accent: string) => void;
  onPrefsChange?: (p: AppPrefs) => void;
}

const QUICK_ACCENTS = ['#e67700', '#2563eb', '#059669', '#7c3aed', '#db2777', '#0891b2'];

export const SettingsView: React.FC<Props> = ({
  theme, customBase, customAccent, onSelectTheme, onChangeCustom, onPrefsChange,
}) => {
  const handleResetAll = () => {
    localStorage.removeItem('vb_prefs');
    localStorage.removeItem('vb_custom_theme');
    onSelectTheme('default');
    window.location.reload();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Настройки платформы Verblume</h1>
          <p className="text-xs opacity-70">Персонализация интерфейса, читалки, уведомлений и помощника Блума</p>
        </div>
        <button type="button" onClick={handleResetAll} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border text-xs font-bold hover:opacity-85" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <RotateCcw className="w-3.5 h-3.5" /> Сбросить настройки
        </button>
      </div>

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2 font-bold text-base">
          <Palette className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Оформление и цветовая схема</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {THEME_PRESETS.map((p) => {
            const active = theme === p.id;
            return (
              <button key={p.id} type="button" onClick={() => onSelectTheme(p.id)} className="flex items-center gap-3 p-3 rounded-xl border-2 text-left transition" style={{ backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-main)', borderColor: active ? 'var(--accent)' : 'var(--border-color)' }}>
                <span className="w-7 h-7 rounded-full shrink-0 border border-slate-500/40" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />
                <div>
                  <div className="text-xs font-bold">{p.name}</div>
                  <div className="text-[11px] opacity-70">{p.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl border flex flex-wrap items-center gap-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-color)' }}>
            <button type="button" onClick={() => onChangeCustom('dark', customAccent)} className="px-3 py-1.5 text-xs font-semibold" style={customBase === 'dark' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}>Тёмная</button>
            <button type="button" onClick={() => onChangeCustom('light', customAccent)} className="px-3 py-1.5 text-xs font-semibold" style={customBase === 'light' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}>Светлая</button>
          </div>
          <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <span>Акцент:</span>
            <input type="color" value={customAccent} onChange={(e) => onChangeCustom(customBase, e.target.value)} className="w-8 h-6 rounded cursor-pointer border-0 bg-transparent" />
          </label>
          <div className="flex items-center gap-1.5 ml-auto">
            {QUICK_ACCENTS.map((hex) => (
              <button key={hex} type="button" onClick={() => onChangeCustom(customBase, hex)} className="w-5 h-5 rounded-full border border-white/70" style={{ backgroundColor: hex }} />
            ))}
          </div>
        </div>
      </div>

      <SettingsGeneralPane onPrefsChange={onPrefsChange} />
    </div>
  );
};
