import React from 'react';
import { Palette, X } from 'lucide-react';
import { THEME_PRESETS, type ThemePresetId } from '../themeEngine';

interface Props {
  open: boolean;
  onClose: () => void;
  theme: ThemePresetId;
  customBase: 'dark' | 'light';
  customAccent: string;
  onSelectTheme: (t: ThemePresetId) => void;
  onChangeCustom: (base: 'dark' | 'light', accent: string) => void;
}

const QUICK_ACCENTS = ['#e67700', '#2563eb', '#059669', '#7c3aed', '#db2777', '#0891b2'];

export const ThemeSettingsModal: React.FC<Props> = ({
  open,
  onClose,
  theme,
  customBase,
  customAccent,
  onSelectTheme,
  onChangeCustom,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-2xl border p-5 shadow-2xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-main)' }}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2 font-bold text-lg">
            <Palette className="w-5 h-5" style={{ color: 'var(--accent)' }} />
            <span>Оформление и умная палитра Verblume</span>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg opacity-70 hover:opacity-100">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-4">
          {THEME_PRESETS.map((p) => {
            const active = theme === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onSelectTheme(p.id)}
                className="flex items-center gap-3 p-3 rounded-xl border-2 text-left transition"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--bg-main)',
                  borderColor: active ? 'var(--accent)' : 'var(--border-color)',
                }}
              >
                <span
                  className="w-7 h-7 rounded-full shrink-0 border border-slate-500/40"
                  style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }}
                />
                <div>
                  <div className="text-sm font-bold">{p.name}</div>
                  <div className="text-xs opacity-70">{p.desc}</div>
                </div>
              </button>
            );
          })}
        </div>

        <div className="p-3.5 rounded-xl border space-y-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="text-xs font-bold uppercase tracking-wider opacity-75">Конструктор своей палитры с автоконтрастом</div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex rounded-lg border overflow-hidden" style={{ borderColor: 'var(--border-color)' }}>
              <button
                type="button"
                onClick={() => onChangeCustom('dark', customAccent)}
                className="px-3 py-1.5 text-xs font-semibold"
                style={customBase === 'dark' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}
              >
                Тёмная основа
              </button>
              <button
                type="button"
                onClick={() => onChangeCustom('light', customAccent)}
                className="px-3 py-1.5 text-xs font-semibold"
                style={customBase === 'light' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}
              >
                Светлая основа
              </button>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <span>Акцент:</span>
              <input
                type="color"
                value={customAccent}
                onChange={(e) => onChangeCustom(customBase, e.target.value)}
                className="w-9 h-7 rounded cursor-pointer border-0 bg-transparent"
              />
            </label>

            <div className="flex items-center gap-1.5 ml-auto">
              {QUICK_ACCENTS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => onChangeCustom(customBase, hex)}
                  className="w-5 h-5 rounded-full border border-white/70"
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
