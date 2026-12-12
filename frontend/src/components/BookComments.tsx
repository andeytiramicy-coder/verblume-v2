import React, { useEffect, useState } from 'react';
import axios from 'axios';

interface CommentItem {
  id: number;
  user_name: string;
  text: string;
  created_at?: string;
  reactions: { emoji: string; count: number }[];
}

export const BookComments: React.FC<{ bookId: number; currentUser?: string }> = ({
  bookId,
  currentUser,
}) => {
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [text, setText] = useState('');

  const loadComments = async () => {
    const res = await axios.get(`/api/books/${bookId}/comments`);
    setComments(res.data || []);
  };

  useEffect(() => {
    loadComments();
  }, [bookId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    await axios.post(`/api/books/${bookId}/comments`, {
      user_name: currentUser || 'Читатель',
      text: text.trim(),
    });
    setText('');
    await loadComments();
  };

  const handleReact = async (commentId: number, emoji: string) => {
    await axios.post(`/api/comments/${commentId}/react`, {
      user_name: currentUser || 'Читатель',
      emoji,
    });
    await loadComments();
  };

  return (
    <div className="mt-8 bg-[#16181d] border border-slate-800 rounded-2xl p-6 space-y-4">
      <h3 className="text-lg font-bold">💬 Отзывы и реакции ({comments.length})</h3>
      <form onSubmit={handleAdd} className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Поделитесь впечатлением о книге..."
          className="flex-1 bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-sm"
        />
        <button type="submit" className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 font-semibold text-sm">
          Отправить
        </button>
      </form>

      <div className="space-y-3">
        {comments.map((c) => (
          <div key={c.id} className="bg-slate-900/90 border border-slate-800 rounded-xl p-4 space-y-2">
            <div className="flex justify-between text-xs text-slate-400">
              <strong className="text-amber-400">{c.user_name}</strong>
              <span>{c.created_at}</span>
            </div>
            <p className="text-sm text-slate-200">{c.text}</p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['❤️', '🔥', '👏', '🤯', '📚'].map((em) => {
                const found = c.reactions?.find((r) => r.emoji === em);
                return (
                  <button
                    key={em}
                    type="button"
                    onClick={() => handleReact(c.id, em)}
                    className={`px-2 py-0.5 rounded-full text-xs border transition ${
                      found
                        ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                        : 'bg-slate-800 border-slate-700 text-slate-400 hover:border-slate-500'
                    }`}
                  >
                    {em} {found ? found.count : ''}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
        {!comments.length && <p className="text-xs text-slate-500">Отзывов пока нет. Будьте первым!</p>}
      </div>
    </div>
  );
};
