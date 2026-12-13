import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { BookCopy, Globe } from 'lucide-react';
import type { Book } from '../types';
import { AuthorStudio } from './AuthorStudio';
import { MoreManageBooks } from './MoreManageBooks';

interface Props {
  books: Book[];
  username: string;
  onOpenBook: (b: Book) => void;
  onOpenMiniSite: () => void;
  onReloadBooks: () => void;
  studioProps: any;
}

export const MoreStudioHub: React.FC<Props> = ({
  books, username, onOpenBook, onOpenMiniSite, onReloadBooks, studioProps,
}) => {
  const [subTab, setSubTab] = useState<'publish' | 'cycles' | 'mybooks' | 'blog'>('publish');
  const [cycles, setCycles] = useState<{ id: number; title: string; author: string; coauthor?: string; description?: string }[]>([]);
  const [cTitle, setCTitle] = useState('');
  const [cCoauthor, setCCoauthor] = useState('');
  const [cDesc, setCDesc] = useState('');

  const loadCycles = () => {
    axios.get('/api/series').then((r) => setCycles(Array.isArray(r.data) ? r.data : [])).catch(() => setCycles([]));
  };

  useEffect(() => { loadCycles(); }, []);

  const handleCreateCycle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cTitle.trim()) return;
    await axios.post('/api/series', { title: cTitle.trim(), author: username, coauthor: cCoauthor.trim(), description: cDesc.trim() });
    setCTitle(''); setCCoauthor(''); setCDesc('');
    loadCycles();
  };

  const tabs: [typeof subTab, string][] = [
    ['publish', 'Публикация'],
    ['cycles', 'Циклы'],
    ['mybooks', 'Мои книги'],
    ['blog', 'Мой блог'],
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map(([id, lbl]) => (
            <button key={id} type="button" onClick={() => setSubTab(id)} className="px-4 py-1.5 rounded-full text-xs font-bold border transition" style={subTab === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
              {lbl}
            </button>
          ))}
        </div>
        <button type="button" onClick={onOpenMiniSite} className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl border text-xs font-bold hover:opacity-85" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
          <Globe className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> Мой мини-сайт
        </button>
      </div>

      {subTab === 'publish' && <AuthorStudio {...studioProps} />}

      {subTab === 'cycles' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <form onSubmit={handleCreateCycle} className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h3 className="font-bold text-sm flex items-center gap-2"><BookCopy className="w-4 h-4" style={{ color: 'var(--accent)' }} /> Создать цикл книг</h3>
            <p className="text-xs opacity-65">Объединяйте книги в общую серию, чтобы читатели видели порядок томов.</p>
            <input required value={cTitle} onChange={(e) => setCTitle(e.target.value)} placeholder="Название цикла (например: Хроники Арии)" className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <input value={cCoauthor} onChange={(e) => setCCoauthor(e.target.value)} placeholder="Соавтор цикла (никнейм, если есть)" className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <textarea rows={2} value={cDesc} onChange={(e) => setCDesc(e.target.value)} placeholder="Общая аннотация цикла..." className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <button type="submit" className="w-full py-2.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Создать цикл</button>
          </form>
          <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <h3 className="font-bold text-sm">Мои циклы и подключённые книги</h3>
            {cycles.length === 0 ? <div className="text-xs opacity-65">У вас пока нет циклов. Создайте первый цикл слева!</div> : cycles.map((c) => (
              <div key={c.id} className="p-3 rounded-xl border text-xs space-y-1" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                <div className="font-bold" style={{ color: 'var(--accent)' }}>{c.title}</div>
                <div className="opacity-75">{c.description || 'Без описания'}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {(subTab === 'mybooks' || subTab === 'blog') && (
        <MoreManageBooks mode={subTab} books={books} username={username} onOpenBook={onOpenBook} onReloadBooks={onReloadBooks} />
      )}
    </div>
  );
};
