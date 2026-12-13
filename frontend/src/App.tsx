import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookOpen, Play, MessageSquare, PenTool, User as UserIcon, LogOut, Palette, Newspaper, Bookmark } from 'lucide-react';
import { useVerblume } from './useVerblume';
import { FeedView } from './components/FeedView';
import { ShowcaseReader } from './components/ShowcaseReader';
import { ShortsLive } from './components/ShortsLive';
import { ClubChat } from './components/ClubChat';
import { AuthorStudio } from './components/AuthorStudio';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { BloomMascot } from './components/BloomMascot';
import { ThemeSettingsModal } from './components/ThemeSettingsModal';
import { ThemePresetId, applyThemeToDocument } from './themeEngine';

type TabId = 'feed' | 'books' | 'shorts' | 'chat' | 'studio' | 'profile';

export default function App() {
  const savedCustom = JSON.parse(localStorage.getItem('vb_custom_theme') || 'null');
  const [theme, setTheme] = useState<ThemePresetId>((localStorage.getItem('vb_theme') as ThemePresetId) || 'default');
  const [customBase, setCustomBase] = useState<'dark' | 'light'>(savedCustom?.base || 'dark');
  const [customAccent, setCustomAccent] = useState<string>(savedCustom?.accent || '#e67700');
  const [themeOpen, setThemeOpen] = useState(false);

  const [tab, setTab] = useState<TabId>('feed');
  const [roomId, setRoomId] = useState('general');
  const vb = useVerblume(tab, roomId, setTab);
  const [profileTarget, setProfileTarget] = useState<string>('Алексей Ветров');

  const [authModal, setAuthModal] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [loginInput, setLoginInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  const [title, setTitle] = useState('');
  const [genre, setGenre] = useState('Фантастика');
  const [desc, setDesc] = useState('');
  const [teaser, setTeaser] = useState('');
  const [chTitle, setChTitle] = useState('Глава 1');
  const [chText, setChText] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => {
    applyThemeToDocument(theme, customBase, customAccent);
  }, [theme, customBase, customAccent]);

  const openProfile = (uname: string) => { setProfileTarget(uname); setTab('profile'); };

  const openBookAndSaveShelf = (b: any) => {
    const key = `vb_shelf_${vb.user?.username || 'Алексей Ветров'}`;
    const prev: number[] = JSON.parse(localStorage.getItem(key) || '[]');
    if (!prev.includes(b.id)) localStorage.setItem(key, JSON.stringify([b.id, ...prev]));
    setTab('books');
    vb.openReader(b);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await axios.post(
      isRegister ? '/api/auth/register' : '/api/auth/login',
      isRegister ? { username: loginInput, email: emailInput, password: passwordInput, role: 'author' } : { login: loginInput, password: passwordInput }
    );
    localStorage.setItem('vb_user', JSON.stringify(res.data.user));
    vb.setUser(res.data.user);
    setProfileTarget(res.data.user.username);
    setAuthModal(false);
  };

  const handleFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('file', file);
    const res = await axios.post('/api/books/import', fd);
    if (!title) setTitle(res.data.title);
    if (res.data.chapters?.length) {
      setChTitle(res.data.chapters[0].title);
      setChText(res.data.chapters[0].content_html.replace(/<[^>]+>/g, '\n').trim());
    }
  };

  const runAiAssist = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post('/api/ai/assist', { prompt: 'Продолжи сцену на 1–2 абзаца в стиле автора.', context: chText });
      setChText((p) => (p ? `${p}\n\n${res.data.reply}` : res.data.reply));
    } finally { setAiLoading(false); }
  };

  const publishBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const html = chText.split('\n').filter(Boolean).map((p) => `<p>${p}</p>`).join('');
    await axios.post('/api/books', { title, author: vb.user?.username || 'Автор Verblume', genre, description: desc, teaser: teaser || chText.slice(0, 140), chapter_title: chTitle, chapter_html: html });
    setTitle(''); setDesc(''); setTeaser(''); setChText('');
    await vb.loadBooks();
    setTab('books');
  };

  const navItems: { id: TabId; label: string; icon: any }[] = [
    { id: 'feed', label: 'Главная лента', icon: Newspaper },
    { id: 'books', label: 'Витрина книг', icon: BookOpen },
    { id: 'shorts', label: 'Шортсы и LIVE', icon: Play },
    { id: 'chat', label: 'Мессенджер', icon: MessageSquare },
    { id: 'studio', label: 'Студия автора', icon: PenTool },
    { id: 'profile', label: 'Библиотека и профиль', icon: Bookmark },
  ];

return (
    <div className="min-h-screen flex flex-col md:flex-row transition-colors" style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r p-4 flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen z-20" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5 font-extrabold text-xl" style={{ color: 'var(--accent)' }}>
              <BookOpen className="w-6 h-6" /><span>Verblume v2</span>
            </div>
            <button onClick={() => setThemeOpen(true)} title="Темы и палитра" className="p-2 rounded-xl border transition hover:opacity-90" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
              <Palette className="w-4 h-4" />
            </button>
          </div>
          <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((it) => (
              <button key={it.id} onClick={() => { vb.setActiveBook(null); if (it.id === 'profile') setProfileTarget(vb.user?.username || 'Алексей Ветров'); setTab(it.id); }} className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition" style={tab === it.id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)' } : { color: 'var(--text-muted)' }}>
                <it.icon className="w-4 h-4 shrink-0" /><span>{it.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
          {vb.user ? (
            <div className="flex items-center justify-between border rounded-xl p-2.5" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <button onClick={() => openProfile(vb.user!.username)} className="text-left">
                <div className="text-xs font-bold" style={{ color: 'var(--accent)' }}>{vb.user.username}</div>
                <div className="text-[11px]" style={{ color: 'var(--text-muted)' }}>Мой профиль</div>
              </button>
              <button onClick={() => { localStorage.removeItem('vb_user'); vb.setUser(null); }} className="p-1.5 rounded-lg hover:bg-red-900/50" style={{ backgroundColor: 'var(--bg-hover)' }}>
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button onClick={() => setAuthModal(true)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
              <UserIcon className="w-4 h-4" /> Войти / Регистрация
            </button>
          )}
        </div>
      </aside>
      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {tab === 'feed' && <FeedView books={vb.books} currentUser={vb.user} onOpenBook={openBookAndSaveShelf} onOpenProfile={openProfile} />}
        {tab === 'books' && <ShowcaseReader books={vb.books} activeBook={vb.activeBook} chapters={vb.chapters} curChapter={vb.curChapter} setCurChapter={vb.setCurChapter} fontSize={vb.fontSize} setFontSize={vb.setFontSize} comments={vb.comments} newComment={vb.newComment} setNewComment={vb.setNewComment} onOpenBook={openBookAndSaveShelf} onBack={() => vb.setActiveBook(null)} onAddComment={vb.addComment} onReact={vb.reactComment} onOpenChat={(id) => { setRoomId(id); setTab('chat'); }} onOpenProfile={openProfile} />}
        {tab === 'shorts' && <ShortsLive books={vb.books} username={vb.user?.username || 'Гость'} onOpenBook={openBookAndSaveShelf} onLikeBook={vb.likeBook} onOpenChat={(id) => { setRoomId(id); setTab('chat'); }} onOpenProfile={openProfile} />}
        {tab === 'chat' && <ClubChat books={vb.books} roomId={roomId} setRoomId={setRoomId} messages={vb.messages} chatInput={vb.chatInput} setChatInput={vb.setChatInput} onSend={vb.sendChat} />}
        {tab === 'studio' && <AuthorStudio title={title} setTitle={setTitle} genre={genre} setGenre={setGenre} desc={desc} setDesc={setDesc} teaser={teaser} setTeaser={setTeaser} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onImport={handleFileImport} onAiAssist={runAiAssist} onPublish={publishBook} />}
        {tab === 'profile' && <ProfileView targetUsername={profileTarget} currentUser={vb.user?.username || 'Алексей Ветров'} allBooks={vb.books} onOpenBook={openBookAndSaveShelf} onOpenProfile={openProfile} />}
      </main>
      <AuthModal open={authModal} isRegister={isRegister} setIsRegister={setIsRegister} loginInput={loginInput} setLoginInput={setLoginInput} emailInput={emailInput} setEmailInput={setEmailInput} passwordInput={passwordInput} setPasswordInput={setPasswordInput} onClose={() => setAuthModal(false)} onSubmit={handleAuth} />
      <ThemeSettingsModal open={themeOpen} onClose={() => setThemeOpen(false)} theme={theme} customBase={customBase} customAccent={customAccent} onSelectTheme={setTheme} onChangeCustom={(b, a) => { setCustomBase(b); setCustomAccent(a); setTheme('custom'); }} />
      <BloomMascot currentTab={tab} books={vb.books} onNavigate={(t) => setTab(t as TabId)} onOpenBook={openBookAndSaveShelf} />
    </div>
  );
}
