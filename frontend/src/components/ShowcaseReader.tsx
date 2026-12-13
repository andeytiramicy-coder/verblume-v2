import React, { useState, useEffect } from 'react';
import { Volume2, Square, MessageCircle, Share2, Fish } from 'lucide-react';
import type { Book, Chapter } from '../types';
import { BookComments } from './BookComments';
import { ReaderTocBar } from './ReaderTocBar';
import { BookShowcaseGrid } from './BookShowcaseGrid';

interface Props {
  books: Book[];
  activeBook: Book | null;
  chapters: Chapter[];
  curChapter: number;
  setCurChapter: (idx: number) => void;
  fontSize: number;
  setFontSize: (fn: (s: number) => number) => void;
  comments: any[];
  newComment: string;
  setNewComment: (v: string) => void;
  onOpenBook: (book: Book) => void;
  onBack: () => void;
  onAddComment: (e: React.FormEvent) => void;
  onReact: (commentId: number, emoji: string) => void;
  onOpenChat: (roomId: string) => void;
  onOpenProfile: (author: string) => void;
}

function rewardBloomFish(): void {
  try {
    const raw = JSON.parse(localStorage.getItem('vb_bloom_state') || 'null') || { fish: 3, xp: 0, hunger: 80, mood: 85, hat: 'none' };
    raw.fish = (raw.fish || 0) + 1;
    raw.xp = (raw.xp || 0) + 10;
    localStorage.setItem('vb_bloom_state', JSON.stringify(raw));
    window.dispatchEvent(new Event('storage'));
  } catch {}
}

export const ShowcaseReader: React.FC<Props> = ({
  books, activeBook, chapters, curChapter, setCurChapter, fontSize, setFontSize,
  onOpenBook, onBack, onOpenChat, onOpenProfile,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [fishToast, setFishToast] = useState(false);

  useEffect(() => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
    if (!activeBook) return;
    localStorage.setItem('vb_last_ch_' + activeBook.id, String(curChapter));
    rewardBloomFish();
    setFishToast(true);
    const t = setTimeout(() => setFishToast(false), 2500);
    return () => clearTimeout(t);
  }, [activeBook?.id, curChapter]);

  const toggleSpeak = (html: string) => {
    if (!window.speechSynthesis) return;
    if (isSpeaking) { window.speechSynthesis.cancel(); setIsSpeaking(false); return; }
    const plain = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const utter = new SpeechSynthesisUtterance(plain);
    utter.lang = 'ru-RU';
    utter.onend = () => setIsSpeaking(false);
    window.speechSynthesis.speak(utter);
    setIsSpeaking(true);
  };

  if (!activeBook) {
    return <BookShowcaseGrid books={books} onOpenBook={onOpenBook} onOpenProfile={onOpenProfile} />;
  }

  const ch = chapters[curChapter];
  const bodyHtml = ch?.content_html || `<p>${activeBook.teaser || activeBook.description}</p>`;
  const currentUser = (() => {
    try { return JSON.parse(localStorage.getItem('vb_user') || 'null')?.username || 'Гость'; } catch { return 'Гость'; }
  })();

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {fishToast && (
        <div className="fixed top-4 right-4 z-50 px-3.5 py-2 rounded-xl border shadow-xl text-xs font-bold flex items-center gap-2" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          <Fish className="w-4 h-4" /> +1 рыбка Блуму за чтение главы!
        </div>
      )}

      <div className="flex flex-wrap justify-between items-center gap-3">
        <button onClick={onBack} className="px-4 py-2 rounded-xl border text-sm font-semibold" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>← Назад к полкам</button>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center border rounded-xl p-1 text-xs" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <button onClick={() => setFontSize((s) => Math.max(14, s - 1))} className="px-2.5 py-0.5 font-bold">A−</button>
            <span className="px-2 opacity-75">{fontSize}px</span>
            <button onClick={() => setFontSize((s) => Math.min(24, s + 1))} className="px-2.5 py-0.5 font-bold">A+</button>
          </div>
          <button onClick={() => toggleSpeak(bodyHtml)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={isSpeaking ? { backgroundColor: '#dc2626', color: '#fff', borderColor: '#dc2626' } : { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
            <span>{isSpeaking ? 'Стоп' : 'Озвучить'}</span>
          </button>
          <button onClick={() => onOpenChat(`book_${activeBook.id}_chat`)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            <MessageCircle className="w-3.5 h-3.5" /> В клуб
          </button>
        </div>
      </div>

      <ReaderTocBar bookId={activeBook.id} chapters={chapters} curChapter={curChapter} onSelectChapter={setCurChapter} chapterText={bodyHtml} />

      <article className="rounded-2xl border p-6 md:p-9 shadow-xl" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex justify-between items-start gap-4 mb-5 pb-4 border-b" style={{ borderColor: 'var(--border-color)' }}>
          <div>
            <h1 className="text-2xl font-bold mb-1">{activeBook.title}</h1>
            <div className="text-sm opacity-75">
              Автор: <button type="button" onClick={() => onOpenProfile(activeBook.author)} className="underline decoration-dotted font-semibold" style={{ color: 'var(--accent)' }}>{activeBook.author}</button> • {activeBook.genre}
            </div>
          </div>
          <button type="button" onClick={() => navigator.clipboard?.writeText(`${window.location.origin}/?book=${activeBook.id}`)} className="p-2 rounded-xl border" style={{ borderColor: 'var(--border-color)' }}><Share2 className="w-4 h-4" /></button>
        </div>
        {ch && <h2 className="text-lg font-bold mb-4" style={{ color: 'var(--accent)' }}>{ch.title}</h2>}
        <div style={{ fontSize: `${fontSize}px` }} className="leading-relaxed space-y-4" dangerouslySetInnerHTML={{ __html: bodyHtml }} />
        {chapters.length > 1 && (
          <div className="mt-8 pt-6 border-t flex justify-between" style={{ borderColor: 'var(--border-color)' }}>
            <button disabled={curChapter === 0} onClick={() => setCurChapter(curChapter - 1)} className="px-4 py-2 rounded-xl border disabled:opacity-40 text-sm font-semibold" style={{ borderColor: 'var(--border-color)' }}>← Предыдущая глава</button>
            <button disabled={curChapter >= chapters.length - 1} onClick={() => setCurChapter(curChapter + 1)} className="px-4 py-2 rounded-xl disabled:opacity-40 text-sm font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Следующая глава →</button>
          </div>
        )}
      </article>

      <BookComments bookId={activeBook.id} currentUser={currentUser} />
    </div>
  );
};
