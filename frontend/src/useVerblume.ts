import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import type { Book, Chapter, ChatMsg } from './types';

export function useVerblume(tab: string, roomId: string, setTab: (t: any) => void) {
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [curChapter, setCurChapter] = useState(0);
  const [fontSize, setFontSize] = useState(17);
  const [comments, setComments] = useState<any[]>([]);
  const [newComment, setNewComment] = useState('');
  const [user, setUser] = useState<{ username: string; role: string } | null>(() => {
    try {
      return JSON.parse(localStorage.getItem('vb_user') || 'null');
    } catch {
      return null;
    }
  });
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [liveReactions, setLiveReactions] = useState<{ id: number; emoji: string }[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const loadBooks = async () => {
    try {
      const res = await axios.get('/api/books');
      setBooks(Array.isArray(res.data) ? res.data : []);
    } catch {
      setBooks([]);
    }
  };

  useEffect(() => {
    loadBooks();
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
        } else {
          setMessages((p) => [...p, data]);
        }
      } catch {}
    };
    wsRef.current = ws;
    return () => ws.close();
  }, [tab, roomId]);

  const openReader = async (book: Book) => {
    setActiveBook(book);
    try {
      const res = await axios.get(`/api/books/${book.id}/chapters`);
      setChapters(Array.isArray(res.data) ? res.data : []);
    } catch {
      setChapters([]);
    }
    setCurChapter(0);
  };

  const likeBook = async (bookId: number) => {
    try {
      const res = await axios.post(`/api/books/${bookId}/like`);
      setBooks((p) => p.map((b) => (b.id === bookId ? { ...b, likes_count: res.data.likes_count } : b)));
    } catch {}
  };

  const addComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBook || !newComment.trim()) return;
    await axios.post(`/api/books/${activeBook.id}/comments`, { user_name: user?.username || 'Гость', text: newComment.trim() });
    setNewComment('');
  };

  const reactComment = async (commentId: number, emoji: string) => {
    await axios.post(`/api/comments/${commentId}/react`, { emoji }).catch(() => {});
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
