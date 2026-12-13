import React from 'react';
import { Award, Heart, MessageSquare } from 'lucide-react';

interface Props {
  booksCount: number;
  shelfCount: number;
  likesCount: number;
  posts: { id: number; content: string; likes_count: number }[];
}

export const ProfileBadges: React.FC<Props> = ({ booksCount, shelfCount, likesCount, posts }) => {
  const bloomXp = (() => {
    try {
      return JSON.parse(localStorage.getItem('vb_bloom_state') || 'null')?.xp || 0;
    } catch {
      return 0;
    }
  })();

  const badges = [
    { id: 'reader', icon: '📚', title: 'Книжный червь', desc: 'Добавлено 2+ книги на полку', unlocked: shelfCount >= 2 },
    { id: 'author', icon: '🖋️', title: 'Голос автора', desc: 'Опубликована хотя бы 1 книга', unlocked: booksCount >= 1 },
    { id: 'bloom', icon: '🐱', title: 'Друг Блума', desc: 'Накоплено 20+ опыта питомца', unlocked: bloomXp >= 20 },
    { id: 'star', icon: '⭐', title: 'Любимец публики', desc: 'Получено 5+ лайков читателей', unlocked: likesCount >= 5 },
  ];

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
        <div className="flex items-center gap-2 font-bold text-sm">
          <Award className="w-4 h-4" style={{ color: 'var(--accent)' }} />
          <span>Достижения и награды</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {badges.map((b) => (
            <div key={b.id} className="p-3 rounded-xl border space-y-1 transition" style={b.unlocked ? { backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)' } : { backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)', opacity: 0.55 }}>
              <div className="text-2xl">{b.icon}</div>
              <div className="font-bold text-xs">{b.title}</div>
              <div className="text-[11px] opacity-75">{b.desc}</div>
            </div>
          ))}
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
