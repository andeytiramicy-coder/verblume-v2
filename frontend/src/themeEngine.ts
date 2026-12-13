export type ThemePresetId =
  | 'default'
  | 'parchment'
  | 'sage'
  | 'academia'
  | 'wagtail'
  | 'accessible'
  | 'custom';

export interface ThemePresetMeta {
  id: ThemePresetId;
  name: string;
  desc: string;
  swatch: [string, string];
}

export const THEME_PRESETS: ThemePresetMeta[] = [
  { id: 'default', name: 'Тёмная тема', desc: 'Ночной обсидиан и золото', swatch: ['#16181d', '#e67700'] },
  { id: 'wagtail', name: 'Светлая тема', desc: 'Дневной режим', swatch: ['#f8fafc', '#2563eb'] },
  { id: 'accessible', name: 'Для слабовидящих', desc: 'Крупный шрифт и контраст', swatch: ['#ffffff', '#000000'] },
  { id: 'parchment', name: 'Тёплый пергамент', desc: 'Бумага для книг', swatch: ['#f4eee4', '#d95d00'] },
  { id: 'sage', name: 'Шалфей и бумага', desc: 'Спокойный для глаз', swatch: ['#e8ede9', '#2f6f4e'] },
  { id: 'academia', name: 'Dark Academia', desc: 'Хвойный и изумруд', swatch: ['#0f1714', '#10b981'] },
  { id: 'custom', name: 'Своя палитра', desc: 'Умный подбор с автоконтрастом', swatch: ['#16181d', '#e67700'] },
];

const PRESET_VARS: Record<Exclude<ThemePresetId, 'custom'>, Record<string, string>> = {
  default: {
    '--bg-main': '#0d0e11',
    '--bg-card': '#16181d',
    '--bg-hover': '#1f222a',
    '--border-color': '#2a2e39',
    '--text-main': '#f8fafc',
    '--text-muted': '#a1a1aa',
    '--accent': '#e67700',
    '--accent-hover': '#ff8c1a',
    '--accent-soft': 'rgba(230, 119, 0, 0.16)',
    '--on-accent': '#ffffff',
  },
  parchment: {
    '--bg-main': '#f4eee4',
    '--bg-card': '#fffdf9',
    '--bg-hover': '#ede3d3',
    '--border-color': '#dfd3c0',
    '--text-main': '#1c1917',
    '--text-muted': '#57534e',
    '--accent': '#d95d00',
    '--accent-hover': '#b84d00',
    '--accent-soft': 'rgba(217, 93, 0, 0.12)',
    '--on-accent': '#ffffff',
  },
  sage: {
    '--bg-main': '#e8ede9',
    '--bg-card': '#f6f9f7',
    '--bg-hover': '#dce5de',
    '--border-color': '#c8d4cc',
    '--text-main': '#1c2620',
    '--text-muted': '#526358',
    '--accent': '#2f6f4e',
    '--accent-hover': '#23543b',
    '--accent-soft': '#d5e3da',
    '--on-accent': '#ffffff',
  },
  academia: {
    '--bg-main': '#0f1714',
    '--bg-card': '#16221d',
    '--bg-hover': '#1e2e27',
    '--border-color': '#293d34',
    '--text-main': '#ecfdf5',
    '--text-muted': '#94a3b8',
    '--accent': '#10b981',
    '--accent-hover': '#059669',
    '--accent-soft': 'rgba(16, 185, 129, 0.15)',
    '--on-accent': '#ffffff',
  },
  wagtail: {
    '--bg-main': '#f8fafc',
    '--bg-card': '#ffffff',
    '--bg-hover': '#f1f5f9',
    '--border-color': '#cbd5e1',
    '--text-main': '#0f172a',
    '--text-muted': '#475569',
    '--accent': '#2563eb',
    '--accent-hover': '#1d4ed8',
    '--accent-soft': 'rgba(37, 99, 235, 0.12)',
    '--on-accent': '#ffffff',
  },
  accessible: {
    '--bg-main': '#ffffff',
    '--bg-card': '#ffffff',
    '--bg-hover': '#f1f5f9',
    '--border-color': '#000000',
    '--text-main': '#000000',
    '--text-muted': '#111827',
    '--accent': '#000000',
    '--accent-hover': '#1f2937',
    '--accent-soft': '#e2e8f0',
    '--on-accent': '#ffffff',
  },
};

function hexToRgb(hex: string) {
  const num = parseInt(hex.replace('#', ''), 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function mixHex(hex1: string, hex2: string, w: number): string {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  const r = Math.round(c1.r * (1 - w) + c2.r * w);
  const g = Math.round(c1.g * (1 - w) + c2.g * w);
  const b = Math.round(c1.b * (1 - w) + c2.b * w);
  return `#${[r, g, b].map((x) => x.toString(16).padStart(2, '0')).join('')}`;
}

function relLum(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const ch = [r, g, b].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

function contrastRatio(c1: string, c2: string): number {
  const l1 = relLum(c1);
  const l2 = relLum(c2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

export function applyThemeToDocument(theme: ThemePresetId, customBase: 'dark' | 'light' = 'dark', customAccent = '#e67700'): void {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  localStorage.setItem('vb_theme', theme);

  if (theme !== 'custom') {
    const vars = PRESET_VARS[theme] || PRESET_VARS.default;
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    return;
  }
  if (!/^#[0-9a-fA-F]{6}$/.test(customAccent)) {
    customAccent = '#e67700';
  }

  const isDark = customBase === 'dark';
  const bgCard = isDark ? mixHex('#14161c', customAccent, 0.08) : '#ffffff';
  const bgMain = isDark ? mixHex('#0b0c10', customAccent, 0.05) : mixHex('#f1f5f9', customAccent, 0.04);
  const bgHover = isDark ? mixHex('#1e222d', customAccent, 0.14) : mixHex('#e2e8f0', customAccent, 0.09);
  const border = isDark ? mixHex('#2e3444', customAccent, 0.32) : mixHex('#94a3b8', customAccent, 0.32);
  const onAccent = contrastRatio(customAccent, '#ffffff') >= contrastRatio(customAccent, '#090d16') ? '#ffffff' : '#090d16';

  root.style.setProperty('--bg-main', bgMain);
  root.style.setProperty('--bg-card', bgCard);
  root.style.setProperty('--bg-hover', bgHover);
  root.style.setProperty('--border-color', border);
  root.style.setProperty('--text-main', isDark ? '#f8fafc' : '#0f172a');
  root.style.setProperty('--text-muted', isDark ? '#cbd5e1' : '#334155');
  root.style.setProperty('--accent', customAccent);
  root.style.setProperty('--accent-hover', customAccent);
  root.style.setProperty('--accent-soft', `${customAccent}2b`);
  root.style.setProperty('--on-accent', onAccent);
  localStorage.setItem('vb_custom_theme', JSON.stringify({ base: customBase, accent: customAccent }));
}
