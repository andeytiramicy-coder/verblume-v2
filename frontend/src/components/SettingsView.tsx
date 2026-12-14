import React, { useState } from 'react';
import { THEME_PRESETS, type ThemePresetId } from '../themeEngine';
import { SettingsProfileTab } from './SettingsProfileTab';
import { SettingsGeneralPane, type AppPrefs } from './SettingsGeneralPane';
import { SettingsSecurityTab } from './SettingsSecurityTab';

interface Props {
  user: { username: string; email?: string; role: string } | null;
  onUpdateUser: (u: { username: string; email?: string; role: string } | null) => void;
  onOpenAuth: () => void;
  theme: ThemePresetId;
  customBase: 'dark' | 'light';
  customAccent: string;
  onSelectTheme: (t: ThemePresetId) => void;
  onChangeCustom: (base: 'dark' | 'light', accent: string) => void;
  onPrefsChange?: (p: AppPrefs) => void;
}

const QUICK_ACCENTS = ['#e67700', '#2563eb', '#059669', '#7c3aed', '#db2777', '#0891b2'];

export const SettingsView: React.FC<Props> = ({
  user, onUpdateUser, onOpenAuth, theme, customBase, customAccent, onSelectTheme, onChangeCustom, onPrefsChange,
}) => {
  const [subTab, setSubTab] = useState<'profile' | 'theme' | 'security' | 'bloom' | 'admin'>('profile');

  const tabs: [typeof subTab, string][] = [
    ['profile', 'Профиль и статусы'],
    ['theme', 'Оформление'],
    ['security', 'Безопасность'],
    ['bloom', 'Помощник Блум'],
    ['admin', 'Админка'],
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-wrap gap-2">
        {tabs.map(([id, lbl]) => (
          <button key={id} type="button" onClick={() => setSubTab(id)} className="px-4 py-1.5 rounded-full text-xs font-bold border transition" style={subTab === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            {lbl}
          </button>
        ))}
      </div>

      {subTab === 'profile' && <SettingsProfileTab user={user} onUpdateUser={onUpdateUser} onOpenAuth={onOpenAuth} />}

      {subTab === 'theme' && (
        <div className="space-y-5">
          <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="font-bold text-sm">Цветовая тема и конструктор палитры</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
              {THEME_PRESETS.map((p) => (
                <button key={p.id} type="button" onClick={() => onSelectTheme(p.id)} className="flex items-center gap-3 p-3 rounded-xl border-2 text-left" style={{ backgroundColor: theme === p.id ? 'var(--accent-soft)' : 'var(--bg-main)', borderColor: theme === p.id ? 'var(--accent)' : 'var(--border-color)' }}>
                  <span className="w-6 h-6 rounded-full shrink-0 border" style={{ background: `linear-gradient(135deg, ${p.swatch[0]} 50%, ${p.swatch[1]} 50%)` }} />
                  <div><div className="text-xs font-bold">{p.name}</div><div className="text-[11px] opacity-65">{p.desc}</div></div>
                </button>
              ))}
            </div>
            <div className="p-3 rounded-xl border flex flex-wrap items-center gap-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <button type="button" onClick={() => onChangeCustom('dark', customAccent)} className="px-3 py-1 rounded-lg text-xs font-bold" style={customBase === 'dark' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}>Тёмная</button>
              <button type="button" onClick={() => onChangeCustom('light', customAccent)} className="px-3 py-1 rounded-lg text-xs font-bold" style={customBase === 'light' ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : {}}>Светлая</button>
              <input type="color" value={customAccent} onChange={(e) => onChangeCustom(customBase, e.target.value)} className="w-8 h-6 bg-transparent cursor-pointer" />
              <div className="flex gap-1.5 ml-auto">{QUICK_ACCENTS.map((h) => <button key={h} type="button" onClick={() => onChangeCustom(customBase, h)} className="w-5 h-5 rounded-full border border-white/70" style={{ backgroundColor: h }} />)}</div>
            </div>
          </div>
          <SettingsGeneralPane onPrefsChange={onPrefsChange} />
        </div>
      )}

      {subTab === 'security' && <SettingsSecurityTab username={user?.username || 'Admin'} />}
      {subTab === 'bloom' && <SettingsGeneralPane onPrefsChange={onPrefsChange} />}

      {subTab === 'admin' && (
        <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <div className="font-bold text-sm">Панель администратора Verblume v2</div>
          <p className="text-xs opacity-70">Управление кэшем, локальными данными и статусом API-сервера (:8000).</p>
          <button type="button" onClick={() => { localStorage.clear(); window.location.reload(); }} className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold">Сбросить локальный кэш платформы</button>
        </div>
      )}
    </div>
  );
};
