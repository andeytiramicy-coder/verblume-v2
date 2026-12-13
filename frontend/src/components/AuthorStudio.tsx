import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import { Sparkles, Upload, Mic, MicOff, Image as ImageIcon, BookCopy, Plus, Wand2 } from 'lucide-react';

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
  setChText: (v: string) => void;
  aiLoading: boolean;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onAiAssist: () => void;
  onPublish: (e: React.FormEvent) => void;
}

export const AuthorStudio: React.FC<Props> = ({
  title,
  setTitle,
  genre,
  setGenre,
  desc,
  setDesc,
  teaser,
  setTeaser,
  chTitle,
  setChTitle,
  chText,
  setChText,
  aiLoading,
  onImport,
  onAiAssist,
  onPublish,
}) => {
  const [recording, setRecording] = useState(false);
  const [voiceNote, setVoiceNote] = useState('');
  const [assembling, setAssembling] = useState(false);
  const [genCoverLoading, setGenCoverLoading] = useState(false);
  const [coverUrl, setCoverUrl] = useState('');
  const [seriesList, setSeriesList] = useState<SeriesItem[]>([]);
  const [selectedSeries, setSelectedSeries] = useState<number>(0);
  const [showNewSeries, setShowNewSeries] = useState(false);
  const [newSeriesTitle, setNewSeriesTitle] = useState('');
  const recRef = useRef<any>(null);

  useEffect(() => {
    const draft = localStorage.getItem('vb_studio_draft');
    if (draft && !chText) setChText(draft);
    axios.get('/api/series').then((r) => setSeriesList(r.data || [])).catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('vb_studio_draft', chText);
  }, [chText]);

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setVoiceNote('Браузер не поддерживает голосовой ввод.');
      return;
    }
    if (recording && recRef.current) {
      recRef.current.stop();
      setRecording(false);
      return;
    }
    const rec = new SR();
    rec.lang = 'ru-RU';
    rec.interimResults = true;
    rec.continuous = true;
    recRef.current = rec;
    rec.onstart = () => {
      setRecording(true);
      setVoiceNote('Идёт запись речи... Скажите «абзац» для новой строки.');
    };
    rec.onresult = (e: any) => {
      let finalChunk = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) finalChunk += e.results[i][0].transcript + ' ';
      }
      if (finalChunk.trim()) {
        const clean = finalChunk.trim();
        if (/^(абзац|новая строка)$/i.test(clean)) {
          setChText((prev) => prev + '\n\n');
        } else {
          setChText((prev) => (prev ? `${prev} ${clean}` : clean));
        }
      }
    };
    rec.onerror = () => {
      setRecording(false);
      setVoiceNote('Диктовка остановлена.');
    };
    rec.onend = () => {
      setRecording(false);
      setVoiceNote('Запись завершена.');
    };
    rec.start();
  };

  const handleAssembleScene = async () => {
    if (!chText.trim()) return;
    setAssembling(true);
    try {
      const res = await axios.post('/api/ai_assemble_scene', {
        notes: chText,
        book_title: title,
        book_desc: desc,
        style: genre,
      });
      if (res.data?.text) setChText(res.data.text);
    } finally {
      setAssembling(false);
    }
  };

  const handleGenerateCover = async () => {
    setGenCoverLoading(true);
    try {
      const res = await axios.post('/api/generate_cover', { title, genre, prompt: desc });
      if (res.data?.cover_url) setCoverUrl(res.data.cover_url);
    } catch {
      setVoiceNote('Не удалось сгенерировать обложку (проверьте ключ GigaChat).');
    } finally {
      setGenCoverLoading(false);
    }
  };

  const createQuickSeries = async () => {
    if (!newSeriesTitle.trim()) return;
    const u = JSON.parse(localStorage.getItem('vb_user') || 'null');
    const res = await axios.post('/api/series', {
      title: newSeriesTitle.trim(),
      author: u?.username || 'Автор Verblume',
    });
    if (res.data?.id) {
      setSeriesList((prev) => [res.data, ...prev]);
      setSelectedSeries(res.data.id);
      setNewSeriesTitle('');
      setShowNewSeries(false);
    }
  };

  const wordsCount = chText.trim() ? chText.trim().split(/\s+/).length : 0;

return (
    <form onSubmit={onPublish} className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <div className="rounded-2xl border p-5 space-y-3.5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <h2 className="text-lg font-bold">Студия автора</h2>

        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Название книги"
          className="w-full border rounded-xl px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
        />

        <input
          value={genre}
          onChange={(e) => setGenre(e.target.value)}
          placeholder="Жанры (через запятую)"
          className="w-full border rounded-xl px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
        />

        <div className="flex gap-2">
          <select
            value={selectedSeries}
            onChange={(e) => setSelectedSeries(Number(e.target.value))}
            className="flex-1 border rounded-xl px-3 py-2 text-sm"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          >
            <option value={0}>Без цикла (одиночная)</option>
            {seriesList.map((s) => (
              <option key={s.id} value={s.id}>Цикл: {s.title}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setShowNewSeries((v) => !v)}
            title="Новый цикл"
            className="px-3 rounded-xl border font-bold"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>

        {showNewSeries && (
          <div className="p-2.5 rounded-xl border space-y-2" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--accent)' }}>
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <BookCopy className="w-3.5 h-3.5" /> Новый цикл книг
            </div>
            <div className="flex gap-1.5">
              <input
                value={newSeriesTitle}
                onChange={(e) => setNewSeriesTitle(e.target.value)}
                placeholder="Название цикла..."
                className="flex-1 border rounded-lg px-2.5 py-1.5 text-xs"
                style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
              />
              <button
                type="button"
                onClick={createQuickSeries}
                className="px-3 py-1.5 rounded-lg text-xs font-bold"
                style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
              >
                OK
              </button>
            </div>
          </div>
        )}

        <textarea
          rows={3}
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
          placeholder="Аннотация книги..."
          className="w-full border rounded-xl px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
        />

        <textarea
          rows={2}
          value={teaser}
          onChange={(e) => setTeaser(e.target.value)}
          placeholder="Цитата-тизер для шортсов..."
          className="w-full border rounded-xl px-3 py-2 text-sm"
          style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
        />

        {coverUrl && (
          <img src={coverUrl} alt="Обложка" className="w-full h-36 object-cover rounded-xl border" style={{ borderColor: 'var(--border-color)' }} />
        )}

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            disabled={genCoverLoading}
            onClick={handleGenerateCover}
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-semibold transition"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          >
            <ImageIcon className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>{genCoverLoading ? 'Рисую...' : 'ИИ-обложка'}</span>
          </button>

          <label
            className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border cursor-pointer text-xs font-semibold transition"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          >
            <Upload className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
            <span>Импорт книги</span>
            <input type="file" accept=".fb2,.docx,.txt,.zip" onChange={onImport} className="hidden" />
          </label>
        </div>

        <div className="flex justify-between text-xs px-2.5 py-2 rounded-xl border opacity-80" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <span>Знаков: <strong>{chText.length}</strong></span>
          <span>Слов: <strong>{wordsCount}</strong></span>
          <span style={{ color: 'var(--accent)' }}>Автосохранено</span>
        </div>

        <button
          type="submit"
          className="w-full py-3 rounded-xl font-bold transition"
          style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}
        >
          Опубликовать книгу
        </button>
      </div>

      <div className="md:col-span-2 rounded-2xl border p-5 flex flex-col" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex flex-wrap justify-between items-center gap-2 mb-3">
          <input
            value={chTitle}
            onChange={(e) => setChTitle(e.target.value)}
            placeholder="Название главы"
            className="flex-1 min-w-[180px] border rounded-xl px-3 py-2 font-semibold"
            style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
          />
          <button
            type="button"
            onClick={toggleVoice}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition ${recording ? 'bg-red-600 text-white' : 'border'}`}
            style={!recording ? { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' } : {}}
          >
            {recording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />}
            <span>{recording ? 'Стоп' : 'Диктовка'}</span>
          </button>
          <button
            type="button"
            disabled={assembling}
            onClick={handleAssembleScene}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl border text-xs font-bold transition disabled:opacity-50"
            style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}
          >
            <Wand2 className="w-3.5 h-3.5" />
            <span>{assembling ? 'Собираю...' : 'Собрать сцену'}</span>
          </button>
          <button
            type="button"
            disabled={aiLoading}
            onClick={onAiAssist}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold disabled:opacity-50 transition"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{aiLoading ? 'Пишет...' : 'Продолжить'}</span>
          </button>
        </div>

        {voiceNote && (
          <div className="text-xs px-3 py-1.5 rounded-lg mb-2 border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', color: 'var(--accent)' }}>
            {voiceNote}
          </div>
        )}

        <textarea
          value={chText}
          onChange={(e) => setChText(e.target.value)}
          placeholder="Начните писать главу или надиктуйте мысли голосом..."
          className="flex-1 min-h-[400px] w-full border rounded-xl p-4 leading-relaxed"
          style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
        />
      </div>
    </form>
  );
};
