import React from 'react';
import { BookOpen, Play, MessageSquare, PenTool, User as UserIcon, LogOut, Palette, Newspaper, Bookmark, Settings } from 'lucide-react';

export type TabId = 'feed' | 'books' | 'shorts' | 'chat' | 'studio' | 'profile' | 'settings';

interface Props {
  tab: TabId;
  user: { username: string; role: string } | null;
  onSelectTab: (t: TabId) => void;
  onOpenTheme: () => void;
  onOpenProfile: (u: string) => void;
  onLogout: () => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: any }[] = [
  { id: 'feed', label: 'Главная лента', icon: Newspaper },
  { id: 'books', label: 'Витрина книг', icon: BookOpen },
  { id: 'shorts', label: 'Шортсы и LIVE', icon: Play },
  { id: 'chat', label: 'Мессенджер', icon: MessageSquare },
  { id: 'studio', label: 'Студия автора', icon: PenTool },
  { id: 'profile', label: 'Библиотека и профиль', icon: Bookmark },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export const AppSidebar: React.FC<Props> = ({
  tab, user, onSelectTab, onOpenTheme, onOpenProfile, onLogout, onOpenAuth,
}) => {
  return (
    <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r p-4 flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen z-20" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2">
          <div className="flex items-center gap-2.5 font-extrabold text-xl" style={{ color: 'var(--accent)' }}>
            <BookOpen className="w-6 h-6" /><span>Verblume v2</span>
          </div>
          <button onClick={onOpenTheme} title="Темы и палитра" className="p-2 rounded-xl border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
            <Palette className="w-4 h-4" />
          </button>
        </div>
        <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
          {NAV_ITEMS.map((it) => (
            <button key={it.id} onClick={() => onSelectTab(it.id)} className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition" style={tab === it.id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { color: 'var(--text-muted)' }}>
              <it.icon className="w-4 h-4 shrink-0" /><span>{it.label}</span>
            </button>
          ))}
        </nav>
      </div>
      <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
        {user ? (
          <div className="flex items-center justify-between border rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <button onClick={() => onOpenProfile(user.username)} className="text-left">
              <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{user.username}</div>
              <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Мой профиль</div>
            </button>
            <button onClick={onLogout} className="p-1.5 rounded-lg hover:bg-red-900/50" style={{ backgroundColor: 'var(--bg-hover)' }}>
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={onOpenAuth} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            <UserIcon className="w-4 h-4" /> Войти / Регистрация
          </button>
        )}
      </div>
    </aside>
  );
};
