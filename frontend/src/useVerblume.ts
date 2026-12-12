import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import type { Book, Chapter, ChatMsg } from './types';

export function useVerblume(tab: string, roomId: string, setTab: (t: any) => void) {
  const [books, setBooks] = useState<Book[]>([]);
  const [activeBook, setActiveBook] = useState<Book | null>(null);
  const [chapters, setChapters] = useState<Chapter[]>([]);
  const [chapterIdx, setChapterIdx] = useState(0);
  const [user, setUser] = useState<{ username: string; role: string } | null>(
    JSON.parse(localStorage.getItem('vb_user') || 'null')
  );
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [msgInput, setMsgInput] = useState('');
  const [liveReactions, setLiveReactions] = useState<{ id: number; emoji: string }[]>([]);
  const wsRef = useRef<WebSocket | null>(null);

  const loadBooks = async () => {
    const res = await axios.get('/api/books');
    setBooks(res.data);
  };

  useEffect(() => { loadBooks(); }, []);

  useEffect(() => {
    if (tab !== 'chat' && tab !== 'shorts') return;
    const targetRoom = tab === 'shorts' ? 'live-stream' : roomId;
    axios.get(`/api/chat/${targetRoom}/history`).then((r) => setMessages(r.data));
    const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
    const ws = new WebSocket(`${proto}://${window.location.host}/ws/chat/${targetRoom}`);
    ws.onmessage = (ev) => {
      const data = JSON.parse(ev.data);
      if (data.reaction) {
        const id = Date.now() + Math.random();
        setLiveReactions((p) => [...p.slice(-15), { id, emoji: data.reaction }]);
        setTimeout(() => setLiveReactions((p) => p.filter((x) => x.id !== id)), 1600);
      } else {
        setMessages((p) => [...p, data]);
      }
    };
    wsRef.current = ws;
    return () => ws.close();
  }, [tab, roomId]);

  const openReader = async (book: Book) => {
    setActiveBook(book);
    const res = await axios.get(`/api/books/${book.id}/chapters`);
    setChapters(res.data);
    setChapterIdx(0);
  };

  const handleLikeBook = async (bookId: number) => {
    const res = await axios.post(`/api/books/${bookId}/like`);
    setBooks((p) => p.map((b) => (b.id === bookId ? { ...b, likes_count: res.data.likes_count } : b)));
  };

  const sendWsMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim() || !wsRef.current) return;
    wsRef.current.send(JSON.stringify({ sender: user?.username || 'Гость', text: msgInput.trim(), is_author: user?.role === 'author' }));
    setMsgInput('');
  };

  const sendLiveEmoji = (emoji: string) => {
    wsRef.current?.send(JSON.stringify({ sender: user?.username || 'Гость', text: emoji, reaction: emoji }));
  };

  return {
    books, activeBook, setActiveBook, chapters, chapterIdx, setChapterIdx,
    user, setUser, messages, msgInput, setMsgInput, liveReactions,
    loadBooks, openReader, handleLikeBook, sendWsMessage, sendLiveEmoji, setTab
  };
}
