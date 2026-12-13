import React, { useState } from 'react';
import axios from 'axios';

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

export const SettingsProfileTab: React.FC<Props> = ({ user, onUpdateUser, onOpenAuth }) => {
  const uname = user?.username || 'Admin';
  const [roles, setRoles] = useState<string[]>(() => {
    try { return JSON.parse(localStorage.getItem('vb_roles_' + uname) || '["reader","author","blogger"]'); } catch { return ['reader', 'author']; }
  });
  const [bio, setBio] = useState(() => localStorage.getItem('vb_bio_' + uname) || '');
  const [nickInput, setNickInput] = useState('');
  const [photo, setPhoto] = useState(() => localStorage.getItem('vb_photo_' + uname) || '');
  const [toast, setToast] = useState('');

  const notify = (msg: string) => { setToast(msg); setTimeout(() => setToast(''), 2000); };

  const toggleRole = (id: string) => {
    setRoles((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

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
    reader.onload = () => { if (typeof reader.result === 'string') setPhoto(reader.result); };
    reader.readAsDataURL(f);
  };

  const saveProfile = () => {
    const nextName = nickInput.trim() || uname;
    if (photo) localStorage.setItem('vb_photo_' + nextName, photo);
    if (user) {
      const updated = { ...user, username: nextName };
      localStorage.setItem('vb_user', JSON.stringify(updated));
      onUpdateUser(updated);
    }
    setNickInput('');
    notify('Профиль обновлён!');
  };

  return (
    <div className="space-y-5">
      {toast && <div className="px-4 py-2 rounded-xl border text-xs font-bold" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>{toast}</div>}
      <div className="rounded-2xl border p-5 flex flex-wrap items-center justify-between gap-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full flex items-center justify-center font-bold text-xl overflow-hidden" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
            {photo ? <img src={photo} alt={uname} className="w-full h-full object-cover" /> : uname[0]?.toUpperCase()}
          </div>
          <div>
            <div className="font-bold text-base">{uname}</div>
            <div className="text-xs opacity-65">{user?.email || 'admin@booktok.ru'}</div>
          </div>
        </div>
        {user ? (
          <button type="button" onClick={() => { localStorage.removeItem('vb_user'); onUpdateUser(null); }} className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold">Выйти</button>
        ) : (
          <button type="button" onClick={onOpenAuth} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Войти</button>
        )}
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

      <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="font-bold text-sm">Аватарка и никнейм</div>
        <input value={nickInput} onChange={(e) => setNickInput(e.target.value)} placeholder="Новый никнейм (если хотите сменить)" className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <input type="file" accept="image/png,image/jpeg" onChange={handlePhoto} className="w-full border rounded-xl px-3 py-2 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
        <button type="button" onClick={saveProfile} className="px-4 py-2 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>Обновить профиль</button>
      </div>
    </div>
  );
};
