import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookCopy, Plus, Save } from 'lucide-react';
import { StudioEditorPane } from './StudioEditorPane';
import { StudioCoverBox } from './StudioCoverBox';
import { GENRES_CATALOG, WORK_FORMATS, AGE_RATINGS, WORK_STATUSES, COVER_SWATCHES } from '../data/genresCatalog';

interface Props {
  title: string; setTitle: (v: string) => void; genre: string; setGenre: (v: string) => void;
  desc: string; setDesc: (v: string) => void; teaser: string; setTeaser: (v: string) => void;
  chTitle: string; setChTitle: (v: string) => void; chText: string; setChText: React.Dispatch<React.SetStateAction<string>>;
  aiLoading: boolean; onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAiAssist: () => void; onPublish: (e: React.FormEvent) => void;
}

export const AuthorStudio: React.FC<Props> = ({
  title, setTitle, genre, setGenre, desc, setDesc, teaser, setTeaser,
  chTitle, setChTitle, chText, setChText, aiLoading, onImport, onAiAssist, onPublish,
}) => {
  const [workFormat, setWorkFormat] = useState(WORK_FORMATS[0]);
  const [mainGenre, setMainGenre] = useState(GENRES_CATALOG[0].name);
  const [subgenres, setSubgenres] = useState<string[]>([]);
  const [ageRating, setAgeRating] = useState('16+');
  const [status, setStatus] = useState(WORK_STATUSES[0]);
  const [coverUrl, setCoverUrl] = useState('');
  const [coverColor, setCoverColor] = useState(COVER_SWATCHES[0]);
  const [seriesList, setSeriesList] = useState<{ id: number; title: string }[]>([]);
  const [selectedSeries, setSelectedSeries] = useState(0);
  const [newSeriesTitle, setNewSeriesTitle] = useState('');
  const [showNewSeries, setShowNewSeries] = useState(false);
  const [note, setNote] = useState('');
  const [genCoverLoading, setGenCoverLoading] = useState(false);

  useEffect(() => {
    const draft = localStorage.getItem('vb_studio_draft');
    if (draft && !chText) setChText(draft);
    axios.get('/api/series').then((r) => setSeriesList(Array.isArray(r.data) ? r.data : [])).catch(() => {});
  }, []);

  useEffect(() => {
    const full = [mainGenre, ...subgenres].filter(Boolean).join(', ');
    if (full && full !== genre) setGenre(full);
  }, [mainGenre, subgenres]);

  const toggleSubgenre = (sg: string) => setSubgenres((p) => (p.includes(sg) ? p.filter((x) => x !== sg) : p.length < 5 ? [...p, sg] : p));

  const handleGenerateCover = async () => {
    setGenCoverLoading(true);
    try {
      const res = await axios.post('/api/generate_cover', { title, genre, prompt: desc });
      if (res.data?.cover_url) setCoverUrl(res.data.cover_url);
    } catch { setNote('ИИ-обложка: проверьте ключ GigaChat или загрузите файл.'); } finally { setGenCoverLoading(false); }
  };

  const createQuickSeries = async () => {
    if (!newSeriesTitle.trim()) return;
    const u = JSON.parse(localStorage.getItem('vb_user') || 'null');
    const res = await axios.post('/api/series', { title: newSeriesTitle.trim(), author: u?.username || 'Admin' }).catch(() => null);
    if (res?.data?.id) { setSeriesList((p) => [res.data, ...p]); setSelectedSeries(res.data.id); setNewSeriesTitle(''); setShowNewSeries(false); }
  };

  const currentSubs = GENRES_CATALOG.find((g) => g.name === mainGenre)?.subgenres || [];

  return (
    <form onSubmit={onPublish} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div data-tour="studio-meta" className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Студия автора</h2>
          <button type="button" onClick={() => { localStorage.setItem('vb_studio_draft', chText); setNote('Черновик сохранён!'); }} className="flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold" style={{ borderColor: 'var(--border-color)' }}><Save className="w-3 h-3" /> Черновик</button>
        </div>
        <input required value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Название книги или комикса" className="w-full border rounded-xl px-3 py-2 text-xs font-semibold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <div className="grid grid-cols-3 gap-1.5">
          <select value={workFormat} onChange={(e) => setWorkFormat(e.target.value)} className="border rounded-xl px-2 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{WORK_FORMATS.map((f) => <option key={f} value={f}>{f}</option>)}</select>
          <select value={ageRating} onChange={(e) => setAgeRating(e.target.value)} className="border rounded-xl px-2 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{AGE_RATINGS.map((r) => <option key={r} value={r}>{r}</option>)}</select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className="border rounded-xl px-2 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{WORK_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}</select>
        </div>
        <select value={mainGenre} onChange={(e) => { setMainGenre(e.target.value); setSubgenres([]); }} className="w-full border rounded-xl px-3 py-2 text-xs font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{GENRES_CATALOG.map((g) => <option key={g.id} value={g.name}>{g.name}</option>)}</select>
        <div className="flex flex-wrap gap-1.5">
          {currentSubs.map((sg) => <button key={sg} type="button" onClick={() => toggleSubgenre(sg)} className="px-2.5 py-1 rounded-full border text-[11px] font-semibold transition" style={subgenres.includes(sg) ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>{sg}</button>)}
        </div>
        <div className="flex gap-1.5">
          <select value={selectedSeries} onChange={(e) => setSelectedSeries(Number(e.target.value))} className="flex-1 border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}><option value={0}>Без цикла</option>{seriesList.map((s) => <option key={s.id} value={s.id}>{s.title}</option>)}</select>
          <button type="button" onClick={() => setShowNewSeries((v) => !v)} className="px-2.5 rounded-xl border" style={{ borderColor: 'var(--border-color)' }}><Plus className="w-3.5 h-3.5" /></button>
        </div>
        {showNewSeries && <div className="flex gap-1.5"><input value={newSeriesTitle} onChange={(e) => setNewSeriesTitle(e.target.value)} placeholder="Новый цикл..." className="flex-1 border rounded-lg px-2 py-1 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} /><button type="button" onClick={createQuickSeries} className="px-3 py-1 rounded-lg text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}><BookCopy className="w-3.5 h-3.5" /></button></div>}
        <textarea rows={2} value={desc} onChange={(e) => setDesc(e.target.value)} placeholder="Аннотация произведения..." className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <textarea rows={2} value={teaser} onChange={(e) => setTeaser(e.target.value)} placeholder="Цитата-тизер для ленты и шортсов..." className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <StudioCoverBox coverUrl={coverUrl} setCoverUrl={setCoverUrl} coverColor={coverColor} setCoverColor={setCoverColor} genCoverLoading={genCoverLoading} onGenerateCover={handleGenerateCover} onImport={onImport} note={note} />
        <button type="submit" className="w-full py-2.5 rounded-xl font-bold text-xs" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Опубликовать произведение</button>
      </div>
      <div data-tour="studio-editor" className="lg:col-span-2">
        <StudioEditorPane title={title} desc={desc} genre={genre} chTitle={chTitle} setChTitle={setChTitle} chText={chText} setChText={setChText} aiLoading={aiLoading} onAiAssist={onAiAssist} onNote={setNote} />
      </div>
    </form>
  );
};
