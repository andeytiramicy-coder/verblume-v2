import React from 'react';
import { Upload, Image as ImageIcon } from 'lucide-react';
import { COVER_SWATCHES } from '../data/genresCatalog';

interface Props {
  coverUrl: string;
  setCoverUrl: (v: string) => void;
  coverColor: string;
  setCoverColor: (v: string) => void;
  genCoverLoading: boolean;
  onGenerateCover: () => void;
  onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
  note: string;
}

export const StudioCoverBox: React.FC<Props> = ({
  coverUrl, setCoverUrl, coverColor, setCoverColor,
  genCoverLoading, onGenerateCover, onImport, note,
}) => {
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { if (typeof r.result === 'string') setCoverUrl(r.result); };
    r.readAsDataURL(f);
  };

  return (
    <div className="space-y-2 pt-1">
      <div className="flex items-center gap-1.5">
        {COVER_SWATCHES.map((c) => (
          <button key={c} type="button" onClick={() => setCoverColor(c)} className="w-5 h-5 rounded-full border" style={{ backgroundColor: c, borderColor: coverColor === c ? '#fff' : 'transparent' }} />
        ))}
        <input value={coverUrl} onChange={(e) => setCoverUrl(e.target.value)} placeholder="URL обложки..." className="flex-1 border rounded-lg px-2 py-1 text-[11px]" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
      </div>
      <div className="flex flex-wrap gap-1.5">
        <label className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold cursor-pointer" style={{ borderColor: 'var(--border-color)' }}>
          <ImageIcon className="w-3.5 h-3.5" /> Обложка
          <input type="file" accept="image/*" onChange={handleFile} className="hidden" />
        </label>
        <button type="button" onClick={onGenerateCover} disabled={genCoverLoading} className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] font-bold" style={{ borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          {genCoverLoading ? 'Генерация...' : 'ИИ-обложка'}
        </button>
        <label className="flex items-center gap-1 px-2.5 py-1.5 rounded-xl border text-[11px] cursor-pointer" style={{ borderColor: 'var(--border-color)' }}>
          <Upload className="w-3.5 h-3.5" /> Импорт
          <input type="file" accept=".fb2,.docx,.txt" onChange={onImport} className="hidden" />
        </label>
      </div>
      {coverUrl && <img src={coverUrl} alt="Обложка" className="w-full h-24 object-cover rounded-xl border" style={{ borderColor: 'var(--border-color)' }} />}
      {note && <div className="text-[11px]" style={{ color: 'var(--accent)' }}>{note}</div>}
    </div>
  );
};
