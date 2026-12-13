import React from 'react';
import { Award, Users } from 'lucide-react';

export interface AuthorRank {
  author: string;
  books_count: number;
  likes: number;
  chars: number;
}

interface Props {
  ranking: AuthorRank[];
  groups: any[];
  onOpenProfile: (username: string) => void;
}

export const FeedSidebar: React.FC<Props> = ({ ranking, groups, onOpenProfile }) => {
  return (
    <aside className="space-y-4">
      <div
        className="rounded-2xl border p-5 space-y-3"
        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
      >
        <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--accent)' }}>
          <Award className="w-4 h-4" />
          <span>Топ авторов Verblume</span>
        </div>
        <div className="space-y-2">
          {ranking.map((r, idx) => (
            <div
              key={r.author}
              onClick={() => onOpenProfile(r.author)}
              className="flex items-center justify-between p-2.5 rounded-xl border cursor-pointer transition"
              style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-xs font-bold w-4" style={{ color: 'var(--accent)' }}>
                  #{idx + 1}
                </span>
                <div>
                  <div className="text-xs font-semibold">{r.author}</div>
                  <div className="text-[11px] opacity-70">
                    Книг: {r.books_count} • {(r.chars || 0).toLocaleString()} зн.
                  </div>
                </div>
              </div>
              <span className="text-xs text-rose-400 font-semibold">❤️ {r.likes}</span>
            </div>
          ))}
        </div>
      </div>

      {groups.length > 0 && (
        <div
          className="rounded-2xl border p-5 space-y-3"
          style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}
        >
          <div className="flex items-center gap-2 font-bold text-sm" style={{ color: 'var(--accent)' }}>
            <Users className="w-4 h-4" />
            <span>Сообщества</span>
          </div>
          <div className="space-y-2">
            {groups.map((g: any) => (
              <div
                key={g.id}
                className="p-2.5 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}
              >
                <div className="font-bold">{g.name}</div>
                <div className="opacity-70">{g.description}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
};
