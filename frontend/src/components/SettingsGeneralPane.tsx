import React, { useState } from 'react';
import { Bell, Type, Cat, Shield, Check } from 'lucide-react';

export interface AppPrefs {
  fontFamily: 'serif' | 'sans' | 'mono';
  defaultFontSize: number;
  lineHeight: number;
  contentWidth: 'narrow' | 'medium' | 'wide';
  pageAnimation: 'slide' | 'fade' | 'none';
  eyeCareWarmth: boolean;
  focusMode: boolean;
  soundEnabled: boolean;
  notifyChapters: boolean;
  notifyLiveStreams: boolean;
  notifyMessages: boolean;
  streakReminder: boolean;
  streakReminderTime: string;
  doNotDisturb: boolean;
  dmPrivacy: 'all' | 'friends' | 'none';
  shelfVisibility: 'public' | 'friends' | 'private';
  showReadingProgress: boolean;
  hideSpoilers: boolean;
  aiPersona: 'concise' | 'detailed' | 'humorous' | 'critic';
  showBloom: boolean;
  bloomNotifications: boolean;
  bloomCaptions: boolean;
  autoPlayShorts: boolean;
  offlineCacheBooks: boolean;
}

const DEFAULT_PREFS: AppPrefs = {
  fontFamily: 'serif',
  defaultFontSize: 17,
  lineHeight: 1.6,
  contentWidth: 'medium',
  pageAnimation: 'slide',
  eyeCareWarmth: false,
  focusMode: false,
  soundEnabled: true,
  notifyChapters: true,
  notifyLiveStreams: true,
  notifyMessages: true,
  streakReminder: true,
  streakReminderTime: '20:00',
  doNotDisturb: false,
  dmPrivacy: 'all',
  shelfVisibility: 'public',
  showReadingProgress: true,
  hideSpoilers: true,
  aiPersona: 'detailed',
  showBloom: true,
  bloomNotifications: true,
  bloomCaptions: true,
  autoPlayShorts: true,
  offlineCacheBooks: true,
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
    window.dispatchEvent(new Event('vb_prefs_updated'));
    document.documentElement.style.setProperty('--reader-font', next.fontFamily === 'mono' ? 'monospace' : next.fontFamily === 'sans' ? 'Inter, sans-serif' : 'Lora, Georgia, serif');
    onPrefsChange?.(next);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1500);
  };

  const toggles: [keyof AppPrefs, string, string][] = [
    ['eyeCareWarmth', 'Защита зрения (тёплый режим)', 'Мягкий янтарный оттенок экрана для вечернего чтения'],
    ['focusMode', 'Режим фокуса при чтении', 'Скрывать боковые панели и лишние кнопки во время чтения'],
    ['notifyChapters', 'Уведомления о новых главах', 'Оповещать при выходе глав у любимых авторов'],
    ['notifyLiveStreams', 'Уведомления о прямых эфирах', 'Сообщать о старте трансляций и встреч с авторами'],
    ['notifyMessages', 'Уведомления мессенджера', 'Пуши о новых личных сообщениях и ответах в клубах'],
    ['streakReminder', 'Напоминание о ежедневном стрике', 'Не давать огоньку чтения сгореть в конце дня'],
    ['doNotDisturb', 'Тихий режим («Не беспокоить»)', 'Отключить все всплывающие оповещения на время сеанса'],
    ['soundEnabled', 'Звуковые эффекты чата и Блума', 'Мягкий звук при получении сообщений'],
    ['showReadingProgress', 'Показывать прогресс чтения в профиле', 'Друзья увидят процент прочитанного и ваши ачивки'],
    ['hideSpoilers', 'Скрывать спойлеры по умолчанию', 'Прятать сюжетные повороты под спойлер-плашку'],
    ['autoPlayShorts', 'Автозапуск видео в Шортсах', 'Отключите для экономии трафика'],
    ['showBloom', 'Показывать помощника Блума', 'Полностью включить или убрать котика Блума с экрана'],
    ['bloomNotifications', 'Всплывающие уведомления Блума', 'Показывать подсказки и приглашения на экскурсию от Блума'],
    ['bloomCaptions', 'Текстовые подписи рядом с Блумом', 'Показывать облачка и подписи над иконкой питомца'],
    ['offlineCacheBooks', 'Автокэширование книг для офлайна', 'Сохранять открытые главы в PWA для чтения без сети'],
  ];

  const handleExportData = () => {
    const data = { prefs, exportedAt: new Date().toISOString() };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'verblume-settings.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleResetPrefs = () => {
    update(DEFAULT_PREFS);
  };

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
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Межстрочный интервал: {prefs.lineHeight}</div>
            <input type="range" min={1.2} max={2.2} step={0.1} value={prefs.lineHeight} onChange={(e) => update({ lineHeight: Number(e.target.value) })} className="w-full accent-amber-500" />
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Ширина колонки текста</div>
            <div className="flex gap-1.5">
              {([['narrow', 'Узкая'], ['medium', 'Средняя'], ['wide', 'Широкая']] as const).map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => update({ contentWidth: id })} className="px-3 py-1.5 rounded-xl border font-bold" style={prefs.contentWidth === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{lbl}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Анимация перелистывания</div>
            <div className="flex gap-1.5">
              {([['slide', 'Сдвиг'], ['fade', 'Плавная'], ['none', 'Без анимации']] as const).map(([id, lbl]) => (
                <button key={id} type="button" onClick={() => update({ pageAnimation: id })} className="px-3 py-1.5 rounded-xl border font-bold" style={prefs.pageAnimation === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{lbl}</button>
              ))}
            </div>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Время напоминания о стрике</div>
            <input type="time" value={prefs.streakReminderTime} onChange={(e) => update({ streakReminderTime: e.target.value })} className="px-3 py-1.5 rounded-xl border font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
          </div>
        </div>
      </div>

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="font-bold text-base">Приватность, ИИ и данные</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Личные сообщения</div>
            <select value={prefs.dmPrivacy} onChange={(e) => update({ dmPrivacy: e.target.value as AppPrefs['dmPrivacy'] })} className="w-full px-3 py-1.5 rounded-xl border font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <option value="all">Все пользователи</option>
              <option value="friends">Только друзья</option>
              <option value="none">Никто</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Видимость книжных полок</div>
            <select value={prefs.shelfVisibility} onChange={(e) => update({ shelfVisibility: e.target.value as AppPrefs['shelfVisibility'] })} className="w-full px-3 py-1.5 rounded-xl border font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <option value="public">Публичные</option>
              <option value="friends">Только друзьям</option>
              <option value="private">Только мне</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <div className="font-semibold opacity-75">Характер ИИ-Блума</div>
            <select value={prefs.aiPersona} onChange={(e) => update({ aiPersona: e.target.value as AppPrefs['aiPersona'] })} className="w-full px-3 py-1.5 rounded-xl border font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <option value="concise">Краткий и по делу</option>
              <option value="detailed">Подробный рассказчик</option>
              <option value="humorous">С лёгким юмором</option>
              <option value="critic">Литературный критик</option>
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-1">
          <button type="button" onClick={handleExportData} className="px-3.5 py-1.5 rounded-xl border text-xs font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>Экспорт настроек (JSON)</button>
          <button type="button" onClick={handleResetPrefs} className="px-3.5 py-1.5 rounded-xl border text-xs font-bold text-rose-500" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>Сбросить по умолчанию</button>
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
