import React, { useState } from 'react';
import axios from 'axios';
import { Camera, RotateCcw, Trash2 } from 'lucide-react';

interface Props {
  user: { username: string; email?: string; role: string } | null;
  onUpdateUser: (u: { username: string; email?: string; role: string } | null) => void;
  onOpenAuth: () => void;
}

const ROLE_FLAGS = [
  { id: 'reader', title: '📚 Читатель', desc: 'Чтение книг, клубы и сообщества' },
  { id: 'author', title: '🖋️ Автор', desc: 'Открывает Студию и публикацию книг' },
  { id: 'blogger', title: '📝 Книжный блогер', desc: 'Подборки и обзоры в ленте' },
  { id: 'critic', title: '🧐 Критик', desc: 'Значок рецензента в постах' },
  { id: 'artist', title: '🎨 Иллюстратор / Комиксист', desc: 'Студия для комиксов и манги' },
  { id: 'beta', title: '🛡️ Бета-ридер', desc: 'Помощь авторам с вычиткой' },
];

function renderCroppedAvatar(src: string, zoom: number, offX: number, offY: number): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const size = 256;
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return resolve(src);
      const baseScale = Math.max(size / img.width, size / img.height);
      const scale = baseScale * zoom;
      const w = img.width * scale;
      const h = img.height * scale;
      const dx = (size - w) / 2 + (offX / 100) * size;
      const dy = (size - h) / 2 + (offY / 100) * size;
      ctx.clearRect(0, 0, size, size);
      ctx.drawImage(img, dx, dy, w, h);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => resolve(src);
    img.src = src;
  });
}

export const SettingsProfileTab: React.FC<Props> = ({ user, onUpdateUser, onOpenAuth }) => {
  const uname = user?.username || 'Admin';
  const [roles, setRoles] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('vb_roles_' + uname) || '["reader","author","blogger"]'); } catch { return ['reader', 'author']; }
  });
  const [bio, setBio] = useState(() => localStorage.getItem('vb_bio_' + uname) || '');
  const [nickInput, setNickInput] = useState('');
  const [photo, setPhoto] = useState(() => localStorage.getItem('vb_photo_' + uname) || '');
  const [rawPhoto, setRawPhoto] = useState<string>('');
  const [zoom, setZoom] = useState(1);
  const [offX, setOffX] = useState(0);
  const [offY, setOffY] = useState(0);
  const [toast, setToast] = useState('');

  const notify = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2000); };
  const toggleRole = (id: string) => setRoles((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const saveStatuses = async () => {
    localStorage.setItem('vb_roles_' + uname, JSON.stringify(roles));
    localStorage.setItem('vb_bio_' + uname, bio.trim());
    await axios.put('/api/profile/' + encodeURIComponent(uname), { bio: bio.trim() }).catch(() => {});
    notify('Статусы и описание сохранены!');
  };

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawPhoto(reader.result);
        setZoom(1); setOffX(0); setOffY(0);
      }
    };
    reader.readAsDataURL(f);
  };

  const saveProfile = async () => {
    const nextName = nickInput.trim() || uname;
    let finalPhoto = photo;
    if (rawPhoto) {
      finalPhoto = await renderCroppedAvatar(rawPhoto, zoom, offX, offY);
      setPhoto(finalPhoto);
      setRawPhoto('');
    }
    if (finalPhoto) localStorage.setItem('vb_photo_' + nextName, finalPhoto);
    if (user) {
      const updated = { ...user, username: nextName };
      localStorage.setItem('vb_user', JSON.stringify(updated));
      onUpdateUser(updated);
    }
    setNickInput('');
    notify('Аватарка и профиль сохранены!');
  };

  const removeAvatar = () => {
    setPhoto(''); setRawPhoto('');
    localStorage.removeItem('vb_photo_' + uname);
    notify('Аватарка удалена');
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-xl border text-xs font-bold" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>{toast}</div>}
      <div className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            {photo ? <img src={photo} alt={uname} className="w-full h-full object-cover" /> : uname[0]?.toUpperCase()}
          </div>
          <div><div className="font-bold text-base">{uname}</div><div className="text-xs opacity-65">{user?.email || 'admin@booktok.ru'}</div></div>
        </div>
        {user ? (
          <button type="button" onClick={() => { localStorage.removeItem('vb_user'); onUpdateUser(null); }} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">Выйти</button>
        ) : (
          <button type="button" onClick={onOpenAuth} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Войти</button>
        )}
      </div>

<div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="font-bold text-sm">Аватарка с предпросмотром и кадрированием</div>
        <div className="flex flex-col sm:flex-row items-center gap-5 p-4 rounded-xl border" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="w-28 h-28 rounded-full border-2 overflow-hidden relative shrink-0 flex items-center justify-center font-bold text-3xl shadow-lg" style={{ borderColor: 'var(--accent)', backgroundColor: 'var(--bg-card)' }}>
            {rawPhoto ? (
              <img src={rawPhoto} alt="Превью" className="w-full h-full object-cover pointer-events-none" style={{ transform: `translate(${offX}%, ${offY}%) scale(${zoom})` }} />
            ) : photo ? (
              <img src={photo} alt={uname} className="w-full h-full object-cover" />
            ) : uname[0]?.toUpperCase()}
          </div>
          <div className="flex-1 w-full space-y-2.5 text-xs">
            <div className="flex flex-wrap gap-2">
              <label className="px-3.5 py-2 rounded-xl font-bold cursor-pointer inline-flex items-center gap-1.5" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
                <Camera className="w-4 h-4" /> Выбрать фото
                <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handlePhoto} className="hidden" />
              </label>
              {rawPhoto && (
                <button type="button" onClick={() => { setZoom(1); setOffX(0); setOffY(0); }} className="px-3 py-2 rounded-xl border font-bold inline-flex items-center gap-1" style={{ borderColor: 'var(--border-color)' }}>
                  <RotateCcw className="w-3.5 h-3.5" /> Сброс кадра
                </button>
              )}
              {(photo || rawPhoto) && (
                <button type="button" onClick={removeAvatar} className="px-3 py-2 rounded-xl border font-bold text-rose-500 inline-flex items-center gap-1" style={{ borderColor: 'var(--border-color)' }}>
                  <Trash2 className="w-3.5 h-3.5" /> Удалить
                </button>
              )}
            </div>
            {rawPhoto && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div><div className="opacity-70 mb-1">Масштаб: {zoom.toFixed(1)}x</div><input type="range" min={1} max={3} step={0.1} value={zoom} onChange={(e) => setZoom(Number(e.target.value))} className="w-full accent-amber-500" /></div>
                <div><div className="opacity-70 mb-1">Сдвиг X: {offX}%</div><input type="range" min={-40} max={40} value={offX} onChange={(e) => setOffX(Number(e.target.value))} className="w-full accent-amber-500" /></div>
                <div><div className="opacity-70 mb-1">Сдвиг Y: {offY}%</div><input type="range" min={-40} max={40} value={offY} onChange={(e) => setOffY(Number(e.target.value))} className="w-full accent-amber-500" /></div>
              </div>
            )}
          </div>
        </div>
        <input value={nickInput} onChange={(e) => setNickInput(e.target.value)} placeholder="Новый никнейм (если хотите сменить)" className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <button type="button" onClick={saveProfile} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Сохранить аватарку и профиль</button>
      </div>

      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="font-bold text-sm">Статусы аккаунта и описание</div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {ROLE_FLAGS.map((r) => (
            <label key={r.id} className="p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: roles.includes(r.id) ? 'var(--accent)' : 'var(--border-color)' }}>
              <input type="checkbox" checked={roles.includes(r.id)} onChange={() => toggleRole(r.id)} className="mt-0.5 accent-amber-500" />
              <div><div className="font-bold">{r.title}</div><div className="text-[11px] opacity-65">{r.desc}</div></div>
            </label>
          ))}
        </div>
        <textarea rows={2} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="О себе (видно при наведении на профиль)..." className="w-full border rounded-xl p-3 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <button type="button" onClick={saveStatuses} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Сохранить статусы и описание</button>
      </div>
    </div>
  );
};
