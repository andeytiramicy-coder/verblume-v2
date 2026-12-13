import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Upload, Image as ImageIcon, BookCopy, Plus } from 'lucide-react';
import { StudioEditorPane } from './StudioEditorPane';

interface SeriesItem {
  id: number;
  title: string;
  author: string;
}

interface Props {
  title: string;
  setTitle: (v: string) => void;
  genre: string;
  setGenre: (v: string) => void;
  desc: string;
  setDesc: (v: string) => void;
  teaser: string;
  setTeaser: (v: string) => void;
  chTitle: string;
  setChTitle: (v: string) => void;
  chText: string;
  setChText: React.Dispatch<React.SetStateAction<string>>;
  aiLoading: boolean;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAiAssist: () => void;
  onPublish: (e: React.FormEvent) => void;
}

export const AuthorStudio: React.FC<Props> = ({
  title, setTitle, genre, setGenre, desc, setDesc, teaser, setTeaser,
  chTitle, setChTitle, chText, setChText, aiLoading, onImport, onAiAssist, onPublish,
}) => {
  const [note, setNote] = useState('');
  const [genCoverLoading, setGenCoverLoading] = useState(false);
  const [coverUrl, setCoverUrl] = useState('');
  const [seriesList, setSeriesList] = useState<SeriesItem[]>([]);
  const [selectedSeries, setSelectedSeries] = useState(0);
  const [showNewSeries, setShowNewSeries] = useState(false);
  const [newSeriesTitle, setNewSeriesTitle] = useState('');

  useEffect(() => {
    const draft = localStorage.getItem('vb_studio_draft');
    if (draft && !chText) setChText(draft);
    axios.get('/api/series').then((r) => setSeriesList(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('vb_studio_draft', chText);
  }, [chText]);

  const handleGenerateCover = async () => {
    setGenCoverLoading(true);
    try {
      const res = await axios.post('/api/generate_cover', { title, genre, prompt: desc });
      if (res.data?.cover_url) setCoverUrl(res.data.cover_url);
    } catch { setNote('Проверьте ключ GigaChat для обложки.'); } finally { setGenCoverLoading(false); }
  };

  const createQuickSeries = async () => {
    if (!newSeriesTitle.trim()) return;
    const u = JSON.parse(localStorage.getItem('vb_user') || 'null');
    const res = await axios.post('/api/series', { title: newSeriesTitle.trim(), author: u?.username || 'Автор Verblume' });
    if (res.data?.id) { setSeriesList((prev) => [res.data, ...prev]); setSelectedSeries(res.data.id); setNewSeriesTitle(''); setShowNewSeries(false); }
  };

  return (
    <form onSubmit={onPublish} className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <h2 className="text-lg font-bold">Студия автора</h2>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название книги" className="w-full border rounded-xl px-3 py-2 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <input value={genre} onChange={(e) => setGenre(e.target.value)} placeholder="Жанры" className="w-full border rounded-xl px-3 py-2 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <div className="flex gap-2">
          <select value={selectedSeries} onChange={(e) => setSelectedSeries(Number(e.target.value))} className="flex-1 border rounded-xl px-3 py-2 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
            <option value={0}>Без цикла</option>
            {seriesList.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}
          </select>
          <button type="button" onClick={() => setShowNewSeries((v) => !v)} className="px-3 rounded-xl border" style={{ borderColor: 'var(--border-color)' }}><Plus className="w-4 h-4" /></button>
        </div>
        {showNewSeries && (
          <div className="p-2.5 rounded-xl border space-y-2" style={{ borderColor: 'var(--accent)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold"><BookCopy className="w-3.5 h-3.5" /> Новый цикл</div>
            <div className="flex gap-1.5">
              <input value={newSeriesTitle} onChange={(e) => setNewSeriesTitle(e.target.value)} placeholder="Название..." className="flex-1 border rounded-lg px-2 py-1 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
              <button type="button" onClick={createQuickSeries} className="px-3 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>OK</button>
            </div>
          </div>
        )}
        <textarea rows={3} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Аннотация книги..." className="w-full border rounded-xl px-3 py-2 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <textarea rows={2} value={teaser} onChange={(e) => setTeaser(e.target.value)} placeholder="Цитата-тизер..." className="w-full border rounded-xl px-3 py-2 text-sm" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        {coverUrl && <img src={coverUrl} alt="Обложка" className="w-full h-36 object-cover rounded-xl border" style={{ borderColor: 'var(--border-color)' }} />}
        {note && <div className="text-xs opacity-75">{note}</div>}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={handleGenerateCover} disabled={genCoverLoading} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            <ImageIcon className="w-3.5 h-3.5" /> {genCoverLoading ? 'Генерация...' : 'ИИ-обложка'}
          </button>
          <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs cursor-pointer" style={{ borderColor: 'var(--border-color)' }}>
            <Upload className="w-3.5 h-3.5" /> Импорт
            <input type="file" accept=".fb2,.docx,.txt" onChange={onImport} className="hidden" />
          </label>
        </div>
        <button type="submit" className="w-full py-2.5 rounded-xl font-bold text-sm" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Опубликовать книгу</button>
      </div>
      <StudioEditorPane title={title} desc={desc} genre={genre} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onAiAssist={onAiAssist} onNote={setNote} />
    </form>
  );
};
