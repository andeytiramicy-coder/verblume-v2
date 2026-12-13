import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Sparkles, Mic, MicOff, Wand2 } from 'lucide-react';

interface Props {
  title: string;
  desc: string;
  genre: string;
  chTitle: string;
  setChTitle: (v: string) => void;
  chText: string;
  setChText: React.Dispatch<React.SetStateAction<string>>;
  aiLoading: boolean;
  onAiAssist: () => void;
  onNote: (msg: string) => void;
}

export const StudioEditorPane: React.FC<Props> = ({
  title, desc, genre, chTitle, setChTitle, chText, setChText, aiLoading, onAiAssist, onNote,
}) => {
  const [recording, setRecording] = useState(false);
  const [assembling, setAssembling] = useState(false);
  const recRef = useRef<any>(null);

  const toggleVoice = () => {
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) { onNote('Браузер не поддерживает голосовой ввод.'); return; }
    if (recording && recRef.current) { recRef.current.stop(); setRecording(false); return; }
    const rec = new SR();
    rec.lang = 'ru-RU';
    rec.interimResults = true;
    rec.continuous = true;
    recRef.current = rec;
    rec.onstart = () => { setRecording(true); onNote('Идёт запись речи...'); };
    rec.onresult = (e: any) => {
      let chunk = '';
      for (let i = e.resultIndex; i < e.results.length; i++) if (e.results[i].isFinal) chunk += e.results[i][0].transcript + ' ';
      const clean = chunk.trim();
      if (clean) setChText((prev) => (/^(абзац|новая строка)$/i.test(clean) ? prev + '\n\n' : prev ? prev + ' ' + clean : clean));
    };
    rec.onerror = () => setRecording(false);
    rec.onend = () => setRecording(false);
    rec.start();
  };

  const handleAssemble = async () => {
    if (!chText.trim()) return;
    setAssembling(true);
    try {
      const res = await axios.post('/api/ai_assemble_scene', { notes: chText, book_title: title, book_desc: desc, style: genre });
      if (res.data?.text) setChText(res.data.text);
    } finally { setAssembling(false); }
  };

  const words = chText.trim() ? chText.trim().split(/\s+/).length : 0;

  return (
    <div className="md:col-span-2 rounded-2xl border p-5 flex flex-col gap-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <div className="flex flex-wrap justify-between items-center gap-2">
        <input value={chTitle} onChange={(e) => setChTitle(e.target.value)} className="border rounded-xl px-3 py-1.5 text-sm font-bold" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={toggleVoice} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={recording ? { backgroundColor: '#dc2626', color: '#fff', borderColor: '#dc2626' } : { borderColor: 'var(--border-color)' }}>
            {recording ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />} {recording ? 'Стоп' : 'Диктовка'}
          </button>
          <button type="button" onClick={handleAssemble} disabled={assembling} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
            <Wand2 className="w-3.5 h-3.5" /> {assembling ? 'Сборка...' : 'Собрать с ИИ'}
          </button>
          <button type="button" onClick={onAiAssist} disabled={aiLoading} className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            <Sparkles className="w-3.5 h-3.5" /> {aiLoading ? 'Пишу...' : 'Продолжить'}
          </button>
        </div>
      </div>
      <textarea required rows={15} value={chText} onChange={(e) => setChText(e.target.value)} placeholder="Текст главы или тезисы для ИИ..." className="flex-1 w-full border rounded-xl p-4 text-sm leading-relaxed" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
      <div className="flex justify-between text-xs opacity-70"><span>Автосохранение черновика включено</span><span>Слов: {words} • Знаков: {chText.length}</span></div>
    </div>
  );
};
