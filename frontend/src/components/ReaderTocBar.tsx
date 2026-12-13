import React, { useState } from 'react';
import axios from 'axios';
import { List, Bookmark, Sparkles } from 'lucide-react';
import type { Chapter } from '../types';

interface Props {
  bookId: number;
  chapters: Chapter[];
  curChapter: number;
  onSelectChapter: (idx: number) => void;
  chapterText: string;
}

export const ReaderTocBar: React.FC<Props> = ({
  bookId, chapters, curChapter, onSelectChapter, chapterText,
}) => {
  const [tocOpen, setTocOpen] = useState(false);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);
  const [bookmarked, setBookmarked] = useState<number | null>(() => {
    const val = localStorage.getItem('vb_bm_' + bookId);
    return val !== null ? Number(val) : null;
  });

  const total = Math.max(1, chapters.length);
  const pct = Math.round(((curChapter + 1) / total) * 100);

  const toggleBookmark = () => {
    if (bookmarked === curChapter) {
      localStorage.removeItem('vb_bm_' + bookId);
      setBookmarked(null);
    } else {
      localStorage.setItem('vb_bm_' + bookId, String(curChapter));
      setBookmarked(curChapter);
    }
  };

  const handleSummarize = async () => {
    setLoading(true);
    try {
      const plain = chapterText.replace(/<[^>]+>/g, ' ').slice(0, 2800);
      const res = await axios.post('/api/ai/assist', {
        prompt: 'Сделай краткий пересказ этой главы в 3–4 предложениях без спойлеров к финалу.',
        context: plain,
      });
      setSummary(res.data?.reply || 'Не удалось получить пересказ.');
    } catch {
      setSummary('ИИ-пересказ временно недоступен (проверьте ключ GigaChat).');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-2xl border p-3.5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => setTocOpen((v) => !v)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--border-color)' }}>
            <List className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Оглавление ({chapters.length || 1})
          </button>
          <button type="button" onClick={toggleBookmark} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={bookmarked === curChapter ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' } : { borderColor: 'var(--border-color)' }}>
            <Bookmark className="w-3.5 h-3.5" /> {bookmarked === curChapter ? 'Закладка здесь' : 'В закладки'}
          </button>
        </div>
        <button type="button" onClick={handleSummarize} disabled={loading} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
          <Sparkles className="w-3.5 h-3.5" /> {loading ? 'Читаю главу...' : 'Краткий пересказ ИИ'}
        </button>
      </div>

      <div className="space-y-1">
        <div className="flex justify-between text-[11px] opacity-70">
          <span>Прогресс чтения: глава {curChapter + 1} из {total}</span>
          <span>{pct}%</span>
        </div>
        <div className="h-1.5 rounded-full overflow-hidden bg-slate-800">
          <div className="h-full transition-all" style={{ width: pct + '%', backgroundColor: 'var(--accent)' }} />
        </div>
      </div>

      {tocOpen && chapters.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1 max-h-44 overflow-y-auto">
          {chapters.map((c, idx) => (
            <button key={c.id} type="button" onClick={() => { onSelectChapter(idx); setTocOpen(false); }} className="text-left px-3 py-1.5 rounded-lg border text-xs truncate" style={idx === curChapter ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              {idx + 1}. {c.title} {bookmarked === idx ? '🔖' : ''}
            </button>
          ))}
        </div>
      )}

      {summary && (
        <div className="p-3 rounded-xl border text-xs leading-relaxed" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--accent)' }}>
          <div className="font-bold mb-1" style={{ color: 'var(--accent)' }}>Пересказ главы от ИИ:</div>
          <div>{summary}</div>
        </div>
      )}
    </div>
  );
};
