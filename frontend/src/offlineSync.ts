import axios from 'axios';
import type { Book, Chapter } from './types';

const BOOKS_CACHE_KEY = 'vb_offline_books';
const CHAPTERS_PREFIX = 'vb_offline_chapters_';
const COMMENTS_PREFIX = 'vb_offline_comments_';
const QUEUE_KEY = 'vb_offline_comment_queue';

export interface PendingComment {
  id: number;
  bookId: number;
  user_name: string;
  text: string;
  created_at: string;
}

export function isOfflineCacheEnabled(): boolean {
  try {
    const p = JSON.parse(localStorage.getItem('vb_prefs') || 'null');
    return !p || p.offlineCacheBooks !== false;
  } catch {
    return true;
  }
}

export function saveOfflineBooks(books: Book[]): void {
  if (!isOfflineCacheEnabled() || !books.length) return;
  try {
    localStorage.setItem(BOOKS_CACHE_KEY, JSON.stringify(books));
  } catch {}
}

export function loadOfflineBooks(): Book[] {
  try {
    const raw = JSON.parse(localStorage.getItem(BOOKS_CACHE_KEY) || 'null');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveOfflineChapters(bookId: number, chapters: Chapter[]): void {
  if (!isOfflineCacheEnabled() || !chapters.length) return;
  try {
    localStorage.setItem(CHAPTERS_PREFIX + bookId, JSON.stringify(chapters));
  } catch {}
}

export function loadOfflineChapters(bookId: number): Chapter[] {
  try {
    const raw = JSON.parse(localStorage.getItem(CHAPTERS_PREFIX + bookId) || 'null');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function saveOfflineComments(bookId: number, comments: any[]): void {
  if (!isOfflineCacheEnabled()) return;
  try {
    localStorage.setItem(COMMENTS_PREFIX + bookId, JSON.stringify(comments));
  } catch {}
}

export function loadOfflineComments(bookId: number): any[] {
  try {
    const raw = JSON.parse(localStorage.getItem(COMMENTS_PREFIX + bookId) || 'null');
    return Array.isArray(raw) ? raw : [];
  } catch {
    return [];
  }
}

export function enqueueOfflineComment(item: PendingComment): void {
  try {
    const q: PendingComment[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    q.push(item);
    localStorage.setItem(QUEUE_KEY, JSON.stringify(q));
  } catch {}
}

export function getQueuedCommentsForBook(bookId: number): any[] {
  try {
    const q: PendingComment[] = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
    return q
      .filter((x) => x.bookId === bookId)
      .map((x) => ({
        id: x.id,
        user_name: x.user_name,
        text: x.text + ' (ожидает сеть)',
        created_at: x.created_at,
        reactions: [],
      }));
  } catch {
    return [];
  }
}

export async function flushOfflineCommentQueue(): Promise<number> {
  if (typeof navigator !== 'undefined' && !navigator.onLine) return 0;
  let q: PendingComment[] = [];
  try {
    q = JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return 0;
  }
  if (!q.length) return 0;

  const remaining: PendingComment[] = [];
  let sent = 0;
  for (const item of q) {
    try {
      await axios.post(`/api/books/${item.bookId}/comments`, {
        user_name: item.user_name,
        text: item.text,
      });
      sent += 1;
    } catch {
      remaining.push(item);
    }
  }
  try {
    localStorage.setItem(QUEUE_KEY, JSON.stringify(remaining));
  } catch {}
  return sent;
}
