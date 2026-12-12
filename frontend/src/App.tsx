import React, { useState } from 'react';
import axios from 'axios';
import { BookOpen, Play, MessageSquare, PenTool, User as UserIcon, LogOut, Sun, Moon, ScrollText } from 'lucide-react';
import { useVerblume } from './useVerblume';
import { ShowcaseReader } from './components/ShowcaseReader';
import { ShortsLive } from './components/ShortsLive';
import { ClubChat } from './components/ClubChat';
import { AuthorStudio } from './components/AuthorStudio';
import { AuthModal } from './components/AuthModal';
import { BloomMascot } from './components/BloomMascot';

type ThemeMode = 'dark' | 'light' | 'parchment';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>((localStorage.getItem('vb_theme') as ThemeMode) || 'dark');
  const [tab, setTab] = useState<'books' | 'shorts' | 'chat' | 'studio'>('books');
  const [roomId, setRoomId] = useState('general');
  const vb = useVerblume(tab, roomId, setTab);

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

  const changeTheme = (t: ThemeMode) => { setTheme(t); localStorage.setItem('vb_theme', t); };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await axios.post(isRegister ? '/api/auth/register' : '/api/auth/login',
      isRegister ? { username: loginInput, email: emailInput, password: passwordInput, role: 'author' } : { login: loginInput, password: passwordInput });
    localStorage.setItem('vb_user', JSON.stringify(res.data.user));
    vb.setUser(res.data.user);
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

  const themeCls = theme === 'light' ? 'bg-slate-100 text-slate-900' : theme === 'parchment' ? 'bg-[#f4eee4] text-stone-900' : 'bg-[#0d0e11] text-slate-100';

  return (
    <div className={`min-h-screen flex flex-col transition-colors ${themeCls}`}>
      <header className="border-b border-slate-800 bg-[#16181d] text-slate-100 px-6 py-3 flex flex-wrap items-center justify-between gap-3 sticky top-0 z-20">
        <div className="flex items-center gap-2 font-bold text-xl text-amber-500"><BookOpen className="w-6 h-6" /><span>Verblume v2</span></div>
        <nav className="flex flex-wrap gap-1.5">
          {[{ id: 'books', label: 'Витрина', icon: BookOpen }, { id: 'shorts', label: 'Шортсы и LIVE', icon: Play }, { id: 'chat', label: 'Клубы и Чаты', icon: MessageSquare }, { id: 'studio', label: 'Студия', icon: PenTool }].map((it) => (
            <button key={it.id} onClick={() => { vb.setActiveBook(null); setTab(it.id as any); }} className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium ${tab === it.id ? 'bg-amber-600 text-white' : 'text-slate-400 hover:bg-slate-800'}`}>
              <it.icon className="w-4 h-4" /><span>{it.label}</span>
            </button>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-900 border border-slate-700 rounded-xl p-1">
            <button onClick={() => changeTheme('dark')} className={`p-1.5 rounded-lg ${theme === 'dark' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><Moon className="w-3.5 h-3.5" /></button>
            <button onClick={() => changeTheme('light')} className={`p-1.5 rounded-lg ${theme === 'light' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><Sun className="w-3.5 h-3.5" /></button>
            <button onClick={() => changeTheme('parchment')} className={`p-1.5 rounded-lg ${theme === 'parchment' ? 'bg-amber-600 text-white' : 'text-slate-400'}`}><ScrollText className="w-3.5 h-3.5" /></button>
          </div>
          {vb.user ? (
            <div className="flex items-center gap-2 text-sm"><span className="text-amber-400 font-semibold">{vb.user.username}</span><button onClick={() => { localStorage.removeItem('vb_user'); vb.setUser(null); }} className="p-2 rounded-lg bg-slate-800"><LogOut className="w-4 h-4" /></button></div>
          ) : (
            <button onClick={() => setAuthModal(true)} className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-sm font-semibold"><UserIcon className="w-4 h-4" /> Войти</button>
          )}
        </div>
      </header>
      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {tab === 'books' && <ShowcaseReader books={vb.books} activeBook={vb.activeBook} chapters={vb.chapters} chapterIdx={vb.chapterIdx} currentUser={vb.user?.username} onOpenReader={vb.openReader} onCloseReader={() => vb.setActiveBook(null)} onChangeChapter={vb.setChapterIdx} onLikeBook={vb.handleLikeBook} />}
        {tab === 'shorts' && <ShortsLive books={vb.books} messages={vb.messages} msgInput={vb.msgInput} setMsgInput={vb.setMsgInput} liveReactions={vb.liveReactions} onSendMessage={vb.sendWsMessage} onSendEmoji={vb.sendLiveEmoji} onReadBook={(b) => { setTab('books'); vb.openReader(b); }} />}
        {tab === 'chat' && <ClubChat books={vb.books} roomId={roomId} setRoomId={setRoomId} messages={vb.messages} msgInput={vb.msgInput} setMsgInput={vb.setMsgInput} onSendMessage={vb.sendWsMessage} />}
        {tab === 'studio' && <AuthorStudio title={title} setTitle={setTitle} genre={genre} setGenre={setGenre} desc={desc} setDesc={setDesc} teaser={teaser} setTeaser={setTeaser} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onFileImport={handleFileImport} onAiAssist={runAiAssist} onPublish={publishBook} />}
      </main>
      <BloomMascot />
      {authModal && <AuthModal isRegister={isRegister} setIsRegister={setIsRegister} loginInput={loginInput} setLoginInput={setLoginInput} emailInput={emailInput} setEmailInput={setEmailInput} passwordInput={passwordInput} setPasswordInput={setPasswordInput} onSubmit={handleAuth} onClose={() => setAuthModal(false)} />}
    </div>
  );
}
