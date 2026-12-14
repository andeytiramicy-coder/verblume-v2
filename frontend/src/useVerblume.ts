import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import type { Book, Chapter, ChatMsg } from './types';
import {
  enqueueOfflineComment,
  flushOfflineCommentQueue,
  getQueuedCommentsForBook,
  loadOfflineBooks,
  loadOfflineChapters,
  loadOfflineComments,
  saveOfflineBooks,
  saveOfflineChapters,
  saveOfflineComments,
} from './offlineSync';

const FALLBACK_BOOKS: Book[] = [
  { id: 1, title: 'Код Архитектора', author: 'Алексей Ветров', genre: 'ЛитРПГ и Фантастика', description: 'Программист попадает в цифровую вселенную с правом переписывать законы магии.', teaser: 'Компиляция реальности началась без предупреждения...', likes_count: 142, chars_count: 118400, color: '#2563eb' },
  { id: 2, title: 'Академия пепельных теней', author: 'Елена Соколова', genre: 'Молодёжная проза (YA), Фэнтези', description: 'Тайный факультет магии пепла хранит секрет исчезновения древних родов.', teaser: 'Пепел помнит имена всех, кто переступил порог башни.', likes_count: 98, chars_count: 85300, color: '#e67700' },
  { id: 3, title: 'Последний рейс «Авроры»', author: 'Максим Громов', genre: 'Триллер и Хоррор', description: 'Ледокол в Арктике принимает сигнал с судна, пропавшего сорок лет назад.', teaser: 'На мостике горел зелёный свет, но вахтенный журнал оборвался в 1984-м.', likes_count: 87, chars_count: 71700, color: '#7c3aed' },
  { id: 4, title: 'Сигнал из пустоты', author: 'Алексей Ветров', genre: 'Фантастика и ЛитРПГ', description: 'Орбитальная станция фиксирует повторяющийся код из-за пределов Солнечной системы.', teaser: 'Первые три импульса были простыми числами, четвёртый — нашим именем.', likes_count: 76, chars_count: 64300, color: '#0891b2' },
  { id: 5, title: 'Пепел забытых башен', author: 'Елена Соколова', genre: 'Фэнтези', description: 'Хроники падения семи цитаделей и последнего хранителя древнего пламени.', teaser: 'Когда погасла седьмая башня, ветер принёс запах грозы.', likes_count: 69, chars_count: 58500, color: '#d97706' },
  { id: 6, title: 'Периметр 404', author: 'Максим Громов', genre: 'Постапокалипсис', description: 'Выжившие в закрытой зоне ищут путь к последнему рабочему ретранслятору.', teaser: 'За бетонной стеной начиналась территория без правил.', likes_count: 64, chars_count: 80000, color: '#059669' },
];

export function useVerblume(tab: string, roomId: string, setTab: (t: any) => void) {
  const [books, setBooks] = useState<Book[]>(FALLBACK_BOOKS);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [curChapter, setCurChapter] = useState(0);
  const [fontSize, setFontSize] = useState(17);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState<{ username: string; role: string } | null>(() => {
    try { return JSON.parse(localStorage.getItem('vb_user') || 'null'); } catch { return null; }
  });
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [liveReactions, setLiveReactions] = useState<{ id: number; emoji: string }[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const likingIdsRef = useRef<Set<number>>(new Set());

  const loadBooks = async () => {
    const cached = loadOfflineBooks();
    if (cached.length > 0) setBooks(cached);
    try {
      const res = await axios.get('/api/books');
      if (Array.isArray(res.data) && res.data.length > 0) {
        setBooks(res.data);
        saveOfflineBooks(res.data);
      }
    } catch {}
  };

  useEffect(() => {
    loadBooks();
    flushOfflineCommentQueue();
    const onOnline = () => {
      flushOfflineCommentQueue().then((sent) => {
        if (sent > 0 && activeBook) fetchBookComments(activeBook.id);
      });
    };
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, []);

  useEffect(() => {
    if (tab !== 'chat' && tab !== 'shorts') return;
    const targetRoom = tab === 'shorts' ? 'live-stream' : roomId;
    axios.get(`/api/chat/${targetRoom}/history`)
      .then((r) => setMessages(Array.isArray(r.data) ? r.data : []))
      .catch(() => setMessages([]));
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${window.location.host}/ws/chat/${targetRoom}`);
    ws.onmessage = (ev) => {
      try {
        const data = JSON.parse(ev.data);
        if (data.reaction) {
          const id = Date.now() + Math.random();
          setLiveReactions((p) => [...p.slice(-15), { id, emoji: data.reaction }]);
          setTimeout(() => setLiveReactions((p) => p.filter((x) => x.id !== id)), 1600);
        } else { setMessages((p) => [...p, data]); }
      } catch {}
    };
    wsRef.current = ws;
    return () => ws.close();
  }, [tab, roomId]);

  const fetchBookComments = async (bookId: number) => {
    const queued = getQueuedCommentsForBook(bookId);
    try {
      const res = await axios.get(`/api/books/${bookId}/comments`);
      const list = Array.isArray(res.data) ? res.data : [];
      saveOfflineComments(bookId, list);
      setComments([...queued, ...list]);
    } catch {
      setComments([...queued, ...loadOfflineComments(bookId)]);
    }
  };

const openReader = async (book: Book) => {
    setActiveBook(book);
    setCurChapter(0);
    const cachedCh = loadOfflineChapters(book.id);
    if (cachedCh.length > 0) setChapters(cachedCh);
    await Promise.all([
      axios.get(`/api/books/${book.id}/chapters`)
        .then((res) => {
          const ch = Array.isArray(res.data) ? res.data : [];
          if (ch.length > 0) {
            setChapters(ch);
            saveOfflineChapters(book.id, ch);
          }
        })
        .catch(() => {
          if (cachedCh.length === 0) setChapters([]);
        }),
      fetchBookComments(book.id),
    ]);
  };

  const likeBook = async (bookId: number) => {
    if (likingIdsRef.current.has(bookId)) return;
    likingIdsRef.current.add(bookId);
    setBooks((p) => p.map((b) => (b.id === bookId ? { ...b, likes_count: (b.likes_count || 0) + 1 } : b)));
    setActiveBook((prev) => (prev && prev.id === bookId ? { ...prev, likes_count: (prev.likes_count || 0) + 1 } : prev));
    try {
      const res = await axios.post(`/api/books/${bookId}/like`);
      if (typeof res.data?.likes_count === 'number') {
        setBooks((p) => p.map((b) => (b.id === bookId ? { ...b, likes_count: res.data.likes_count } : b)));
        setActiveBook((prev) => (prev && prev.id === bookId ? { ...prev, likes_count: res.data.likes_count } : prev));
      }
    } catch {} finally {
      setTimeout(() => likingIdsRef.current.delete(bookId), 400);
    }
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook || !newComment.trim()) return;
    const text = newComment.trim();
    const authorName = user?.username || 'Гость';
    const tempId = Date.now();
    setNewComment('');
    const isOffline = typeof navigator !== 'undefined' && !navigator.onLine;
    setComments((prev) => [
      { id: tempId, user_name: authorName, text: isOffline ? text + ' (ожидает сеть)' : text, created_at: 'только что', reactions: [] },
      ...prev,
    ]);
    try {
      if (isOffline) throw new Error('offline');
      await axios.post(`/api/books/${activeBook.id}/comments`, { user_name: authorName, text });
      await fetchBookComments(activeBook.id);
    } catch {
      enqueueOfflineComment({
        id: tempId,
        bookId: activeBook.id,
        user_name: authorName,
        text,
        created_at: new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
      });
    }
  };

  const reactComment = async (commentId: number, emoji: string) => {
    if (!activeBook) return;
    const authorName = user?.username || 'Гость';
    try {
      await axios.post(`/api/comments/${commentId}/react`, { user_name: authorName, emoji });
      await fetchBookComments(activeBook.id);
    } catch {}
  };

  const sendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !wsRef.current) return;
    wsRef.current.send(JSON.stringify({ sender: user?.username || 'Гость', text: chatInput.trim(), is_author: user?.role === 'author' }));
    setChatInput('');
  };

  const sendLiveEmoji = (emoji: string) => {
    wsRef.current?.send(JSON.stringify({ sender: user?.username || 'Гость', text: emoji, reaction: emoji }));
  };

  return {
    books, activeBook, setActiveBook, chapters, curChapter, setCurChapter,
    fontSize, setFontSize, comments, newComment, setNewComment,
    user, setUser, messages, chatInput, setChatInput, liveReactions,
    loadBooks, openReader, likeBook, addComment, reactComment, sendChat, sendLiveEmoji, setTab,
  };
}
