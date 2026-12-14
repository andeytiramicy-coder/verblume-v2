import React, { useState } from 'react';
import { Award, Heart, MessageSquare } from 'lucide-react';
import { build100Achievements } from '../data/achievements100';

interface Props {
  booksCount: number;
  shelfCount: number;
  likesCount: number;
  posts: { id: number; content: string; likes_count: number }[];
}

const CATS = ['Все', 'Чтение', 'Авторство', 'Сообщество', 'Блум и питомец', 'Коллекционер'] as const;

export const ProfileBadges: React.FC<Props> = ({ booksCount, shelfCount, likesCount, posts }) => {
  const [cat, setCat] = useState<(typeof CATS)[number]>('Все');
  const [status, setStatus] = useState<'all' | 'unlocked' | 'locked'>('all');

  const bloomXp = (() => {
    try {
      return JSON.parse(localStorage.getItem('vb_bloom_state') || 'null')?.xp || 0;
    } catch {
      return 0;
    }
  })();

  const allBadges = build100Achievements({
    booksCount,
    shelfCount,
    likesCount,
    postsCount: posts.length,
    bloomXp,
  });

  const unlockedCount = allBadges.filter((b) => b.current >= b.target).length;
  const visible = allBadges.filter((b) => {
    const isDone = b.current >= b.target;
    if (cat !== 'Все' && b.cat !== cat) return false;
    if (status === 'unlocked' && !isDone) return false;
    if (status === 'locked' && isDone) return false;
    return true;
  });

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border p-5 space-y-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-bold text-sm">
            <Award className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <span>Достижения ({unlockedCount} / {allBadges.length})</span>
          </div>
          <div className="flex gap-1.5 text-xs">
            {([['all', 'Все'], ['unlocked', 'Полученные'], ['locked', 'В процессе']] as const).map(([id, lbl]) => (
              <button
                key={id}
                type="button"
                onClick={() => setStatus(id)}
                className="px-2.5 py-1 rounded-lg border font-bold"
                style={status === id ? { backgroundColor: 'var(--accent)', color: 'var(--on-accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {CATS.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCat(c)}
              className="px-3 py-1 rounded-full border text-[11px] font-bold"
              style={cat === c ? { backgroundColor: 'var(--accent-soft)', color: 'var(--accent)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', opacity: 0.8 }}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 max-h-[520px] overflow-y-auto pr-1">
          {visible.map((b) => {
            const unlocked = b.current >= b.target;
            const pct = Math.min(100, Math.round((b.current / Math.max(1, b.target)) * 100));
            return (
              <div
                key={b.id}
                className="p-3 rounded-xl border space-y-1.5 transition"
                style={unlocked ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', opacity: 0.72 }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xl">{b.icon}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full border" style={{ borderColor: 'var(--border-color)' }}>
                    {b.current} / {b.target}
                  </span>
                </div>
                <div className="font-bold text-xs">{b.title}</div>
                <div className="text-[11px] opacity-75">{b.desc}</div>
                <div className="w-full h-1.5 rounded-full overflow-hidden bg-black/25">
                  <div className="h-full transition-all" style={{ width: pct + '%', backgroundColor: 'var(--accent)' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2 font-bold text-sm">
          <MessageSquare className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Публикации в ленте ({posts.length})</span>
        </div>
        {posts.length === 0 ? (
          <div className="text-xs opacity-65">У пользователя пока нет постов в общей ленте.</div>
        ) : (
          <div className="space-y-2.5">
            {posts.map((p) => (
              <div key={p.id} className="p-3 rounded-xl border text-xs flex justify-between items-start gap-3" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
                <p className="leading-relaxed whitespace-pre-line">{p.content}</p>
                <span className="flex items-center gap-1 shrink-0 font-bold text-rose-400">
                  <Heart className="w-3.5 h-3.5" /> {p.likes_count || 0}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
