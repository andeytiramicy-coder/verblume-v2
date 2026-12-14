import React, { useState, useEffect } from "react";
import axios from "axios";
import { BookOpen, Flame, Award, Quote, Sparkles, Sun, Moon, Coffee } from "lucide-react";

const API_BASE = "http://localhost:8000/api/reading";

const THEMES = {
  light: { bg: "#ffffff", text: "#1f2937", card: "#f3f4f6", accent: "#6366f1" },
  dark: { bg: "#111827", text: "#f9fafb", card: "#1f2937", accent: "#818cf8" },
  sepia: { bg: "#f4ecd8", text: "#433422", card: "#e9dec3", accent: "#92400e" },
  midnight: { bg: "#0f172a", text: "#e2e8f0", card: "#1e293b", accent: "#38bdf8" },
};

export default function ReadingHub({ userId = 1 }) {
  const [theme, setTheme] = useState("sepia");
  const [profile, setProfile] = useState({ shelves: [], gamification: { streak_days: 0, total_pages_read: 0, badges: [] } });
  const [quotes, setQuotes] = useState([]);
  const [quoteForm, setQuoteForm] = useState({ book_title: "", author: "", quote_text: "", theme: "sepia" });
  const [aiMode, setAiMode] = useState("vibe_match");
  const [aiInput, setAiInput] = useState("");
  const [aiResult, setAiResult] = useState(null);

  const currentTheme = THEMES[theme] || THEMES.sepia;

  const loadData = async () => {
    try {
      const [profRes, quotesRes] = await Promise.all([
        axios.get(`${API_BASE}/shelf/${userId}`),
        axios.get(`${API_BASE}/quotes`),
      ]);
      setProfile(profRes.data);
      setQuotes(quotesRes.data.items || []);
    } catch (e) {
      console.error("Failed to load reading hub data", e);
    }
  };

  useEffect(() => {
    loadData();
  }, [userId]);

  const handleLogPages = async () => {
    try {
      await axios.post(`${API_BASE}/shelf`, {
        user_id: userId,
        book_id: 101,
        status: "reading",
        current_page: (profile.gamification.total_pages_read || 0) + 15,
        total_pages: 320,
      });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleCreateQuote = async (e) => {
    e.preventDefault();
    if (!quoteForm.quote_text.trim()) return;
    try {
      await axios.post(`${API_BASE}/quotes`, { user_id: userId, ...quoteForm });
      setQuoteForm({ book_title: "", author: "", quote_text: "", theme });
      loadData();
    } catch (e) {
      console.error(e);
    }
  };

  const handleAskAI = async () => {
    try {
      const payload =
        aiMode === "vibe_match"
          ? { mode: "vibe_match", vibe_prompt: aiInput }
          : aiMode === "no_spoiler_recap"
          ? { mode: "no_spoiler_recap", book_title: aiInput || "Тень ветра", up_to_chapter: 5 }
          : { mode: "book_quiz", book_title: aiInput || "Тень ветра" };
      const res = await axios.post(`${API_BASE}/ai-companion`, payload);
      setAiResult(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div style={{ backgroundColor: currentTheme.bg, color: currentTheme.text, padding: "20px", borderRadius: "16px", transition: "all 0.25s" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px" }}>
        <h2 style={{ display: "flex", alignItems: "center", gap: "8px", margin: 0 }}>
          <BookOpen size={22} /> Verblume Reading Hub
        </h2>
        <div style={{ display: "flex", gap: "8px" }}>
          <button onClick={() => setTheme("light")} title="Light"><Sun size={16} /></button>
          <button onClick={() => setTheme("sepia")} title="Sepia"><Coffee size={16} /></button>
          <button onClick={() => setTheme("dark")} title="Dark"><Moon size={16} /></button>
        </div>
      </div>

      <div style={{ backgroundColor: currentTheme.card, padding: "14px", borderRadius: "12px", marginBottom: "16px" }}>
        <div style={{ display: "flex", gap: "16px", alignItems: "center", flexWrap: "wrap" }}>
          <span><Flame size={18} color="#f97316" /> Стрик: <b>{profile.gamification.streak_days} дн.</b></span>
          <span>📖 Страниц: <b>{profile.gamification.total_pages_read}</b></span>
          <button onClick={handleLogPages} style={{ backgroundColor: currentTheme.accent, color: "#fff", border: "none", padding: "6px 12px", borderRadius: "8px", cursor: "pointer" }}>
            +15 страниц сегодня
          </button>
        </div>
        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "10px" }}>
          {(profile.gamification.badges || []).map((badge, idx) => (
            <span key={idx} style={{ padding: "4px 10px", borderRadius: "999px", fontSize: "12px", border: `1px solid ${currentTheme.accent}` }}>
              <Award size={12} style={{ marginRight: "4px" }} />{badge}
            </span>
          ))}
        </div>
      </div>

      <div style={{ backgroundColor: currentTheme.card, padding: "14px", borderRadius: "12px", marginBottom: "16px" }}>
        <h3 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: "6px" }}><Sparkles size={18} /> ИИ-Компаньон</h3>
        <div style={{ display: "flex", gap: "8px", marginBottom: "8px" }}>
          <select value={aiMode} onChange={(e) => setAiMode(e.target.value)} style={{ padding: "6px", borderRadius: "8px" }}>
            <option value="vibe_match">Подбор по вайбу</option>
            <option value="no_spoiler_recap">Пересказ без спойлеров</option>
            <option value="book_quiz">Викторина по книге</option>
          </select>
          <input
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder="Введите настроение или название книги..."
            style={{ flex: 1, padding: "6px 10px", borderRadius: "8px" }}
          />
          <button onClick={handleAskAI} style={{ backgroundColor: currentTheme.accent, color: "#fff", border: "none", padding: "6px 14px", borderRadius: "8px" }}>
            Запустить
          </button>
        </div>
        {aiResult && <pre style={{ fontSize: "12px", whiteSpace: "pre-wrap", margin: 0 }}>{JSON.stringify(aiResult, null, 2)}</pre>}
      </div>

      <div style={{ backgroundColor: currentTheme.card, padding: "14px", borderRadius: "12px" }}>
        <h3 style={{ marginTop: 0, display: "flex", alignItems: "center", gap: "6px" }}><Quote size={18} /> Карточки цитат</h3>
        <form onSubmit={handleCreateQuote} style={{ display: "grid", gap: "8px", marginBottom: "12px" }}>
          <input placeholder="Книга" value={quoteForm.book_title} onChange={(e) => setQuoteForm({ ...quoteForm, book_title: e.target.value })} />
          <input placeholder="Автор" value={quoteForm.author} onChange={(e) => setQuoteForm({ ...quoteForm, author: e.target.value })} />
          <textarea placeholder="Текст любимой цитаты..." value={quoteForm.quote_text} onChange={(e) => setQuoteForm({ ...quoteForm, quote_text: e.target.value })} />
          <button type="submit" style={{ backgroundColor: currentTheme.accent, color: "#fff", border: "none", padding: "8px", borderRadius: "8px" }}>
            Опубликовать карточку цитаты
          </button>
        </form>
        <div style={{ display: "grid", gap: "8px" }}>
          {quotes.map((q) => (
            <blockquote key={q.id} style={{ margin: 0, padding: "10px", borderLeft: `3px solid ${currentTheme.accent}`, backgroundColor: currentTheme.bg, borderRadius: "8px" }}>
              «{q.quote_text}» — <b>{q.book_title}</b> ({q.author})
            </blockquote>
          ))}
        </div>
      </div>
    </div>
  );
}
