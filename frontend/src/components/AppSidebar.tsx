import React, { useState } from 'react';
import { BookOpen, Home, Play, MessageSquare, Library, MoreHorizontal, Settings, Pin } from 'lucide-react';

export type TabId = 'feed' | 'shorts' | 'chat' | 'library' | 'more' | 'settings' | 'books' | 'profile';

interface Props {
  tab: TabId;
  user: { username: string; role: string } | null;
  onSelectTab: (t: TabId) => void;
  onOpenProfile: (u: string) => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; shortLabel: string; icon: any }[] = [
  { id: 'feed', label: 'Главная лента', shortLabel: 'Лента', icon: Home },
  { id: 'shorts', label: 'Книжные шортсы', shortLabel: 'Шортсы', icon: Play },
  { id: 'chat', label: 'Мессенджер', shortLabel: 'Чаты', icon: MessageSquare },
  { id: 'library', label: 'Библиотека', shortLabel: 'Книги', icon: Library },
  { id: 'more', label: 'Студия', shortLabel: 'Студия', icon: MoreHorizontal },
  { id: 'settings', label: 'Настройки', shortLabel: 'Ещё', icon: Settings },
];

export const AppSidebar: React.FC<Props> = ({ tab, user, onSelectTab, onOpenProfile, onOpenAuth }) => {
  const [hovered, setHovered] = useState(false);
  const [pinned, setPinned] = useState(false);
  const expanded = hovered || pinned;

  const uname = user?.username || 'Admin';
  const avatarPhoto = localStorage.getItem('vb_photo_' + uname) || '';

  return (
    <>
      <header className="md:hidden sticky top-0 z-30 flex items-center justify-between px-4 py-2.5 border-b backdrop-blur-md" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <button type="button" onClick={() => onSelectTab('feed')} className="flex items-center gap-2.5">
          <span className="w-8 h-8 rounded-xl flex items-center justify-center border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
            <BookOpen className="w-4 h-4" />
          </span>
          <span className="font-extrabold text-base tracking-tight">Verblume</span>
        </button>
        <button type="button" onClick={() => (user ? onOpenProfile(user.username) : onOpenAuth())} className="flex items-center gap-2 px-2.5 py-1 rounded-full border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs overflow-hidden" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            {avatarPhoto ? <img src={avatarPhoto} alt={uname} className="w-full h-full object-cover" /> : uname[0]?.toUpperCase()}
          </div>
          <span className="text-xs font-bold">{user ? uname : 'Войти'}</span>
        </button>
      </header>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t px-1 py-1.5 flex items-center justify-around backdrop-blur-md" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', paddingBottom: 'max(0.375rem, env(safe-area-inset-bottom))' }}>
        {NAV_ITEMS.map((it) => {
          const active = tab === it.id || (it.id === 'library' && tab === 'books');
          return (
            <button key={it.id} type="button" onClick={() => onSelectTab(it.id)} className="flex flex-col items-center justify-center gap-0.5 py-1 px-2 rounded-xl min-w-[48px] transition-colors" style={active ? { color: 'var(--accent)' } : { color: 'var(--text-muted)' }}>
              <it.icon className="w-5 h-5" />
              <span className="text-[10px] font-bold leading-none">{it.shortLabel}</span>
            </button>
          );
        })}
      </nav>

      <aside
        data-tour="sidebar-nav"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        className={'hidden md:block border-r py-3 shrink-0 sticky top-0 h-screen z-30 overflow-hidden transition-[width] duration-300 ease-in-out ' + (expanded ? 'w-64' : 'w-[68px]')}
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="w-64 px-2.5 flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <button type="button" onClick={() => onSelectTab('feed')} className="flex items-center gap-3">
              <span className="w-10 h-10 rounded-xl flex items-center justify-center border shrink-0" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
                <BookOpen className="w-5 h-5" />
              </span>
              <span className={'font-extrabold text-lg whitespace-nowrap transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'opacity-0')}>Verblume</span>
            </button>
            <button type="button" onClick={() => setPinned((p) => !p)} title={pinned ? 'Открепить меню' : 'Закрепить меню'} className={'flex p-1.5 rounded-lg border transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'opacity-0 pointer-events-none')} style={{ borderColor: pinned ? 'var(--accent)' : 'var(--border-color)', color: pinned ? 'var(--accent)' : 'var(--text-muted)' }}>
              <Pin className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className={'rounded-2xl border p-2 flex flex-col items-center gap-1 transition-colors duration-200 ' + (expanded ? 'p-3' : 'border-transparent bg-transparent')} style={expanded ? { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' } : {}}>
            <button type="button" onClick={() => (user ? onOpenProfile(user.username) : onOpenAuth())} className="flex flex-col items-center gap-1 w-full">
              <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm overflow-hidden shrink-0 shadow" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                {avatarPhoto ? <img src={avatarPhoto} alt={uname} className="w-full h-full object-cover" /> : uname[0]?.toUpperCase()}
              </div>
              <div className={'flex flex-col items-center min-w-0 transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'opacity-0')}>
                <span className="text-[11px] opacity-70 truncate">📚 Читатель, 📝 Блогер</span>
                <span className="text-xs font-bold truncate">{user ? uname : 'Войти'}</span>
              </div>
            </button>
            <button type="button" onClick={() => { if (user) { localStorage.removeItem('vb_user'); window.location.reload(); } else onOpenAuth(); }} className={'w-full py-1 rounded-lg border text-[11px] font-semibold mt-1 transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'hidden')} style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              {user ? 'Выйти' : 'Войти в аккаунт'}
            </button>
          </div>

          <nav className="flex flex-col gap-1.5 overflow-hidden w-full">
            {NAV_ITEMS.map((it) => {
              const active = tab === it.id || (it.id === 'library' && tab === 'books');
              return (
                <button key={it.id} type="button" onClick={() => onSelectTab(it.id)} className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition-colors" style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { color: 'var(--text-muted)' }}>
                  <it.icon className="w-5 h-5 shrink-0" />
                  <span className={'transition-opacity duration-200 ' + (expanded ? 'opacity-100' : 'opacity-0')}>{it.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </aside>
    </>
  );
};
