import React from 'react';
import { Heart, BookOpen, MessageCircle } from 'lucide-react';
import type { Book } from '../types';

export interface PostItem {
  id: number;
  user_name: string;
  user_role: string;
  book_id?: number | null;
  content: string;
  likes_count: number;
}

const POST_EMOJIS = ['❤️', '🔥', '😂', '😱', '👏', '📚'];

interface Props {
  post: PostItem;
  attachedBook?: Book;
  commentsOpen: boolean;
  comments: any[];
  commentInput: string;
  onCommentInput: (val: string) => void;
  onSubmitComment: () => void;
  onToggleComments: () => void;
  onLike: (e: React.MouseEvent) => void;
  onSpawnEmoji: (em: string, e: React.MouseEvent) => void;
  onOpenBook: (book: Book) => void;
  onOpenProfile: (username: string) => void;
}

export const FeedPostCard: React.FC<Props> = ({
  post, attachedBook, commentsOpen, comments, commentInput,
  onCommentInput, onSubmitComment, onToggleComments, onLike, onSpawnEmoji, onOpenBook, onOpenProfile,
}) => {
  return (
    <div className="rounded-2xl border p-5 space-y-3" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
      <button type="button" onClick={() => onOpenProfile(post.user_name)} className="flex items-center gap-2.5 text-left">
        <div className="w-9 h-9 rounded-full flex items-center justify-center font-bold text-sm border" style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--accent)', color: 'var(--accent)' }}>
          {post.user_name[0]?.toUpperCase()}
        </div>
        <div>
          <div className="font-semibold text-sm">{post.user_name}</div>
          <div className="text-[11px] opacity-70">{post.user_role}</div>
        </div>
      </button>

      <p className="text-sm leading-relaxed whitespace-pre-line">{post.content}</p>

      {attachedBook && (
        <div onClick={() => onOpenBook(attachedBook)} className="border rounded-xl p-3 flex items-center justify-between cursor-pointer" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
          <div className="flex items-center gap-2.5">
            <BookOpen className="w-4 h-4" style={{ color: 'var(--accent)' }} />
            <div>
              <div className="text-xs font-bold">{attachedBook.title}</div>
              <div className="text-[11px] opacity-70">{attachedBook.genre}</div>
            </div>
          </div>
          <span className="text-xs font-bold" style={{ color: 'var(--accent)' }}>Читать →</span>
        </div>
      )}

      <div className="pt-2 border-t flex items-center gap-4" style={{ borderColor: 'var(--border-color)' }}>
        <button type="button" onClick={onLike} className="flex items-center gap-1.5 text-xs opacity-85">
          <Heart className="w-4 h-4 text-rose-500" /> <span>{post.likes_count || 0}</span>
        </button>
        <button type="button" onClick={onToggleComments} className="flex items-center gap-1.5 text-xs opacity-85">
          <MessageCircle className="w-4 h-4 text-sky-400" /> <span>Комментарии</span>
        </button>
      </div>

      {commentsOpen && (
        <div className="pt-3 border-t space-y-2.5" style={{ borderColor: 'var(--border-color)' }}>
          {comments.map((c: any) => (
            <div key={c.id} className="p-2.5 rounded-xl border text-xs space-y-1.5" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }}>
              <div className="font-bold" style={{ color: 'var(--accent)' }}>{c.user_name}</div>
              <div>{c.text}</div>
              <div className="flex gap-1 pt-1">
                {POST_EMOJIS.map((em) => (
                  <button key={em} type="button" onClick={(e) => onSpawnEmoji(em, e)} className="px-1.5 py-0.5 rounded border text-xs" style={{ borderColor: 'var(--border-color)' }}>
                    {em}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <input value={commentInput} onChange={(e) => onCommentInput(e.target.value)} placeholder="Написать комментарий..." className="flex-1 border rounded-xl px-3 py-1.5 text-xs" style={{ backgroundColor: 'var(--bg-main)', borderColor: 'var(--border-color)' }} />
            <button type="button" onClick={onSubmitComment} className="px-3 py-1.5 rounded-xl text-xs font-bold" style={{ backgroundColor: 'var(--accent)', color: 'var(--on-accent)' }}>
              Отправить
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
