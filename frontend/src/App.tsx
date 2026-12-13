import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useVerblume } from './useVerblume';
import { AppSidebar, type TabId } from './components/AppSidebar';
import { FeedView } from './components/FeedView';
import { ShowcaseReader } from './components/ShowcaseReader';
import { ShortsLive } from './components/ShortsLive';
import { ClubChat } from './components/ClubChat';
import { AuthorStudio } from './components/AuthorStudio';
import { ProfileView } from './components/ProfileView';
import { AuthModal } from './components/AuthModal';
import { BloomMascot } from './components/BloomMascot';
import { ThemeSettingsModal } from './components/ThemeSettingsModal';
import { SettingsView } from './components/SettingsView';
import { type ThemePresetId, applyThemeToDocument } from './themeEngine';

export default function App() {
  const savedCustom = (() => { try { return JSON.parse(localStorage.getItem('vb_custom_theme') || 'null'); } catch { return null; } })();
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

  useEffect(() => { applyThemeToDocument(theme, customBase, customAccent); }, [theme, customBase, customAccent]);

  const openProfile = (uname: string) => { setProfileTarget(uname); setTab('profile'); };
  const openBookAndSaveShelf = (b: any) => {
    const key = 'vb_shelf_' + (vb.user?.username || 'Алексей Ветров');
    const prev: number[] = JSON.parse(localStorage.getItem(key) || '[]');
    if (!prev.includes(b.id)) localStorage.setItem(key, JSON.stringify([b.id, ...prev]));
    setTab('books');
    vb.openReader(b);
  };

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await axios.post(isRegister ? '/api/auth/register' : '/api/auth/login', isRegister ? { username: loginInput, email: emailInput, password: passwordInput, role: 'author' } : { login: loginInput, password: passwordInput });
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
    if (res.data.chapters?.length) { setChTitle(res.data.chapters[0].title); setChText(res.data.chapters[0].content_html.replace(/<[^>]+>/g, '\n').trim()); }
  };

  const runAiAssist = async () => {
    setAiLoading(true);
    try {
      const res = await axios.post('/api/ai/assist', { prompt: 'Продолжи сцену на 1–2 абзаца в стиле автора.', context: chText });
      setChText((p) => (p ? p + '\n\n' + res.data.reply : res.data.reply));
    } finally { setAiLoading(false); }
  };

  const publishBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const html = chText.split('\n').filter(Boolean).map((p) => '<p>' + p + '</p>').join('');
    await axios.post('/api/books', { title, author: vb.user?.username || 'Автор Verblume', genre, description: desc, teaser: teaser || chText.slice(0, 140), chapter_title: chTitle, chapter_html: html });
    setTitle(''); setDesc(''); setTeaser(''); setChText('');
    await vb.loadBooks();
    setTab('books');
  };

  const handleSelectTab = (t: TabId) => {
    vb.setActiveBook(null);
    if (t === 'profile') setProfileTarget(vb.user?.username || 'Алексей Ветров');
    setTab(t);
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row transition-colors" style={{ backgroundColor: 'var(--bg-main)', color: 'var(--text-main)' }}>
      <AppSidebar tab={tab} user={vb.user} onSelectTab={handleSelectTab} onOpenTheme={() => setThemeOpen(true)} onOpenProfile={openProfile} onLogout={() => { localStorage.removeItem('vb_user'); vb.setUser(null); }} onOpenAuth={() => setAuthModal(true)} />
      <main className="flex-1 max-w-6xl w-full mx-auto p-6">
        {tab === 'feed' && <FeedView books={vb.books} currentUser={vb.user} onOpenBook={openBookAndSaveShelf} onOpenProfile={openProfile} />}
        {tab === 'books' && <ShowcaseReader books={vb.books} activeBook={vb.activeBook} chapters={vb.chapters} curChapter={vb.curChapter} setCurChapter={vb.setCurChapter} fontSize={vb.fontSize} setFontSize={vb.setFontSize} comments={vb.comments} newComment={vb.newComment} setNewComment={vb.setNewComment} onOpenBook={openBookAndSaveShelf} onBack={() => vb.setActiveBook(null)} onAddComment={vb.addComment} onReact={vb.reactComment} onOpenChat={(r) => { setRoomId(r); setTab('chat'); }} onOpenProfile={openProfile} />}
        {tab === 'shorts' && <ShortsLive books={vb.books} username={vb.user?.username || 'Гость'} onOpenBook={openBookAndSaveShelf} onLikeBook={vb.likeBook} onOpenChat={(r) => { setRoomId(r); setTab('chat'); }} onOpenProfile={openProfile} />}
        {tab === 'chat' && <ClubChat books={vb.books} roomId={roomId} setRoomId={setRoomId} messages={vb.messages} chatInput={vb.chatInput} setChatInput={vb.setChatInput} onSend={vb.sendChat} />}
        {tab === 'studio' && <AuthorStudio title={title} setTitle={setTitle} genre={genre} setGenre={setGenre} desc={desc} setDesc={setDesc} teaser={teaser} setTeaser={setTeaser} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onImport={handleFileImport} onAiAssist={runAiAssist} onPublish={publishBook} />}
        {tab === 'profile' && <ProfileView targetUsername={profileTarget} currentUser={vb.user?.username || 'Алексей Ветров'} allBooks={vb.books} onOpenBook={openBookAndSaveShelf} onOpenProfile={openProfile} />}
      </main>
      <BloomMascot currentTab={tab} books={vb.books} onNavigate={(t) => setTab(t as TabId)} onOpenBook={openBookAndSaveShelf} />
      <ThemeSettingsModal open={themeOpen} onClose={() => setThemeOpen(false)} theme={theme} customBase={customBase} customAccent={customAccent} onSelectTheme={setTheme} onChangeCustom={(b, a) => { setCustomBase(b); setCustomAccent(a); }} />
      {authModal && <AuthModal isRegister={isRegister} setIsRegister={setIsRegister} loginInput={loginInput} setLoginInput={setLoginInput} emailInput={emailInput} setEmailInput={setEmailInput} passwordInput={passwordInput} setPasswordInput={setPasswordInput} onSubmit={handleAuth} onClose={() => setAuthModal(false)} />}
    </div>
  );
}
