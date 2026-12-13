import React, { useState } from 'react';
import axios from 'axios';
import { BookOpen, Play, MessageSquare, PenTool, User as UserIcon, LogOut, Sun, Moon, ScrollText, Newspaper } from 'lucide-react';
import { useVerblume } from './useVerblume';
import { FeedView } from './components/FeedView';
import { ShowcaseReader } from './components/ShowcaseReader';
import { ShortsLive } from './components/ShortsLive';
import { ClubChat } from './components/ClubChat';
import { AuthorStudio } from './components/AuthorStudio';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { BloomMascot } from './components/BloomMascot';

type TabId = 'feed' | 'books' | 'shorts' | 'chat' | 'studio' | 'profile';
type ThemeMode = 'dark' | 'light' | 'parchment';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>((localStorage.getItem('vb_theme') as ThemeMode) || 'dark');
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

  React.useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  const changeTheme = (t: ThemeMode) => {
    setTheme(t);
    localStorage.setItem('vb_theme', t);
    document.documentElement.setAttribute('data-theme', t);
  };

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
    const res = await axios.post(isRegister ? '/api/auth/register' : '/api/auth/login',
      isRegister ? { username: loginInput, email: emailInput, password: passwordInput, role: 'author' } : { login: loginInput, password: passwordInput });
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
    { id: 'feed', label: 'Лента', icon: Newspaper },
    { id: 'books', label: 'Витрина', icon: BookOpen },
    { id: 'shorts', label: 'Шортсы и LIVE', icon: Play },
    { id: 'chat', label: 'Клубы и Чаты', icon: MessageSquare },
    { id: 'studio', label: 'Студия автора', icon: PenTool },
    { id: 'profile', label: 'Профиль', icon: UserIcon },
  ];

  const themeCls = theme === 'light' ? 'bg-slate-100 text-slate-900' : theme === 'parchment' ? 'bg-[#f4eee4] text-stone-900' : 'bg-[#0d0e11] text-slate-100';

  return (
    <div className={`min-h-screen flex flex-col md:flex-row transition-colors ${themeCls}`}>
      <aside className="w-full md:w-64 bg-[#16181d] border-b md:border-b-0 md:border-r border-slate-800 p-4 flex flex-col justify-between shrink-0 md:sticky md:top-0 md:h-screen z-20">
        <div className="space-y-6">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2.5 font-extrabold text-xl text-amber-500">
              <BookOpen className="w-6 h-6" /><span>Verblume</span>
            </div>
            <div className="flex bg-slate-900 border border-slate-700 rounded-lg p-0.5">
              <button onClick={() => changeTheme('dark')} className={`p-1 rounded ${theme === 'dark' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><Moon className="w-3.5 h-3.5" /></button>
              <button onClick={() => changeTheme('light')} className={`p-1 rounded ${theme === 'light' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><Sun className="w-3.5 h-3.5" /></button>
              <button onClick={() => changeTheme('parchment')} className={`p-1 rounded ${theme === 'parchment' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><ScrollText className="w-3.5 h-3.5" /></button>
            </div>
          </div>

          <nav className="flex md:flex-col gap-1.5 overflow-x-auto">
            {navItems.map((it) => (
              <button key={it.id} onClick={() => { vb.setActiveBook(null); if (it.id === 'profile') setProfileTarget(vb.user?.username || 'Алексей Ветров'); setTab(it.id); }} className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap transition ${tab === it.id ? 'bg-amber-600 text-white shadow-lg shadow-amber-900/30' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-200'}`}>
                <it.icon className="w-4 h-4 shrink-0" /><span>{it.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <div className="pt-4 border-t border-slate-800">
          {vb.user ? (
            <div className="flex items-center justify-between bg-slate-900/90 border border-slate-800 rounded-xl p-2.5">
              <button onClick={() => openProfile(vb.user!.username)} className="text-left">
                <div className="text-xs font-bold text-amber-400">{vb.user.username}</div>
                <div className="text-[11px] text-slate-400">Личный кабинет</div>
              </button>
              <button onClick={() => { localStorage.removeItem('vb_user'); vb.setUser(null); }} className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-900/60 text-slate-300"><LogOut className="w-4 h-4" /></button>
            </div>
          ) : (
            <button onClick={() => setAuthModal(true)} className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-sm font-bold text-white">
              <UserIcon className="w-4 h-4" /> Войти / Регистрация
            </button>
          )}
        </div>
      </aside>

      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {tab === 'feed' && <FeedView books={vb.books} currentUser={vb.user} onOpenBook={openBookAndSaveShelf} onOpenProfile={openProfile} />}
        {tab === 'books' && <ShowcaseReader books={vb.books} activeBook={vb.activeBook} chapters={vb.chapters} chapterIdx={vb.chapterIdx} currentUser={vb.user?.username} onOpenReader={openBookAndSaveShelf} onCloseReader={() => vb.setActiveBook(null)} onChangeChapter={vb.setChapterIdx} onLikeBook={vb.handleLikeBook} />}
        {tab === 'shorts' && <ShortsLive books={vb.books} messages={vb.messages} msgInput={vb.msgInput} setMsgInput={vb.setMsgInput} liveReactions={vb.liveReactions} onSendMessage={vb.sendWsMessage} onSendEmoji={vb.sendLiveEmoji} onReadBook={openBookAndSaveShelf} />}
        {tab === 'chat' && <ClubChat books={vb.books} roomId={roomId} setRoomId={setRoomId} messages={vb.messages} msgInput={vb.msgInput} setMsgInput={vb.setMsgInput} onSendMessage={vb.sendWsMessage} />}
        {tab === 'studio' && <AuthorStudio title={title} setTitle={setTitle} genre={genre} setGenre={setGenre} desc={desc} setDesc={setDesc} teaser={teaser} setTeaser={setTeaser} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onFileImport={handleFileImport} onAiAssist={runAiAssist} onPublish={publishBook} />}
        {tab === 'profile' && <ProfileView username={profileTarget} viewer={vb.user} allBooks={vb.books} onOpenBook={openBookAndSaveShelf} />}
      </main>

      <BloomMascot />
      {authModal && <AuthModal isRegister={isRegister} setIsRegister={setIsRegister} loginInput={loginInput} setLoginInput={setLoginInput} emailInput={emailInput} setEmailInput={setEmailInput} passwordInput={passwordInput} setPasswordInput={setPasswordInput} onSubmit={handleAuth} onClose={() => setAuthModal(false)} />}
    </div>
  );
}

<AuthModal
        open={authModal}
        isRegister={isRegister}
        setIsRegister={setIsRegister}
        loginInput={loginInput}
        setLoginInput={setLoginInput}
        emailInput={emailInput}
        setEmailInput={setEmailInput}
        passwordInput={passwordInput}
        setPasswordInput={setPasswordInput}
        onClose={() => setAuthModal(false)}
        onSubmit={handleAuth}
      />
      <ThemeSettingsModal
        open={themeOpen}
        onClose={() => setThemeOpen(false)}
        theme={theme}
        customBase={customBase}
        customAccent={customAccent}
        onSelectTheme={setTheme}
        onChangeCustom={(b, a) => {
          setCustomBase(b);
          setCustomAccent(a);
          setTheme('custom');
        }}
      />
      <BloomMascot
        currentTab={tab}
        books={vb.books}
        onNavigate={(t) => setTab(t as TabId)}
        onOpenBook={openBookAndSaveShelf}
      />
    </div>
  );
}
