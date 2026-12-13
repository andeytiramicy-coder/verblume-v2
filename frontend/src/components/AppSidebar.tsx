import React from 'react';
import { BookOpen, Home, Play, MessageSquare, Library, MoreHorizontal, Settings } from 'lucide-react';

export type TabId = 'feed' | 'shorts' | 'chat' | 'library' | 'more' | 'settings' | 'books' | 'profile';

interface Props {
  tab: TabId;
  user: { username: string; role: string } | null;
  onSelectTab: (t: TabId) => void;
  onOpenProfile: (u: string) => void;
  onOpenAuth: () => void;
}

const NAV_ITEMS: { id: TabId; label: string; icon: any }[] = [
  { id: 'feed', label: 'Лента', icon: Home },
  { id: 'shorts', label: 'Шортсы и LIVE', icon: Play },
  { id: 'chat', label: 'Мессенджер', icon: MessageSquare },
  { id: 'library', label: 'Библиотека', icon: Library },
  { id: 'more', label: 'Кабинет и публикации', icon: MoreHorizontal },
  { id: 'settings', label: 'Настройки', icon: Settings },
];

export const AppSidebar: React.FC<Props> = ({
  tab, user, onSelectTab, onOpenProfile, onOpenAuth,
}) => {
  const uname = user?.username || 'Admin';
  const avatarPhoto = localStorage.getItem('vb_photo_' + uname) || '';

  return (
    <aside className="w-full md:w-20 border-b md:border-b-0 md:border-r py-3 px-2 flex md:flex-col items-center justify-between shrink-0 md:sticky md:top-0 md:h-screen z-20" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="flex md:flex-col items-center gap-4 w-full">
        <button type="button" onClick={() => onSelectTab('feed')} title="Verblume v2" className="w-11 h-11 rounded-2xl flex items-center justify-center border shadow" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
          <BookOpen className="w-5 h-5" />
        </button>

        <button type="button" onClick={() => (user ? onOpenProfile(user.username) : onOpenAuth())} className="flex flex-col items-center gap-1 group">
          <div className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm overflow-hidden shadow" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            {avatarPhoto ? <img src={avatarPhoto} alt={uname} className="w-full h-full object-cover" /> : uname[0]?.toUpperCase()}
          </div>
          <span className="text-[10px] font-semibold max-w-[64px] truncate opacity-80 group-hover:opacity-100">{user ? uname : 'Войти'}</span>
        </button>

        <nav className="flex md:flex-col items-center gap-2 overflow-x-auto w-full justify-center">
          {NAV_ITEMS.map((it) => {
            const active = tab === it.id || (it.id === 'library' && tab === 'books');
            return (
              <button
                key={it.id}
                type="button"
                onClick={() => onSelectTab(it.id)}
                title={it.label}
                className="w-11 h-11 rounded-xl flex items-center justify-center transition shrink-0"
                style={active ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { color: 'var(--text-muted)' }}
              >
                <it.icon className="w-5 h-5" />
              </button>
            );
          })}
        </nav>
      </div>
    </aside>
  );
};
