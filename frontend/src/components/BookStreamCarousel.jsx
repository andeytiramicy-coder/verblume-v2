import React, { useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star, BookOpen } from "lucide-react";

const SAMPLE_BOOKS = [
  { id: 1, title: "Тень ветра", author: "Карлос Руис Сафон", rating: 4.9, genre: "Мистика", coverColor: "linear-gradient(135deg, #1e3a8a, #3b82f6)" },
  { id: 2, title: "Ночной цирк", author: "Эрин Моргенштерн", rating: 4.8, genre: "Фэнтези", coverColor: "linear-gradient(135deg, #4c1d95, #8b5cf6)" },
  { id: 3, title: "Пиранези", author: "Сюзанна Кларк", rating: 4.7, genre: "Маг. реализм", coverColor: "linear-gradient(135deg, #064e3b, #10b981)" },
  { id: 4, title: "Дюна", author: "Фрэнк Герберт", rating: 4.9, genre: "Sci-Fi", coverColor: "linear-gradient(135deg, #78350f, #f59e0b)" },
  { id: 5, title: "Имя ветра", author: "Патрик Ротфусс", rating: 4.9, genre: "Фэнтези", coverColor: "linear-gradient(135deg, #7f1d1d, #ef4444)" },
  { id: 6, title: "Гиперион", author: "Дэн Симмонс", rating: 4.8, genre: "Киберпанк", coverColor: "linear-gradient(135deg, #312e81, #6366f1)" },
  { id: 7, title: "Три товарища", author: "Э. М. Ремарк", rating: 4.9, genre: "Классика", coverColor: "linear-gradient(135deg, #374151, #6b7280)" },
  { id: 8, title: "Мастер и Маргарита", author: "М. Булгаков", rating: 5.0, genre: "Классика", coverColor: "linear-gradient(135deg, #581c87, #c084fc)" },
];

export default function BookStreamCarousel({ books = SAMPLE_BOOKS, onSelectBook }) {
  const trackRef = useRef(null);
  const [scrollPercent, setScrollPercent] = useState(0);

  const handleTrackScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setScrollPercent(0);
      return;
    }
    setScrollPercent(Math.round((el.scrollLeft / maxScroll) * 100));
  };

  const handleSliderChange = (e) => {
    const val = Number(e.target.value);
    setScrollPercent(val);
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollLeft = (val / 100) * maxScroll;
  };

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    el.scrollBy({ left: direction * 420, behavior: "smooth" });
  };

  return (
    <section
      style={{
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
        backgroundColor: "#18181b",
        color: "#fafafa",
        borderRadius: "16px",
        padding: "18px",
        marginBottom: "24px",
        overflow: "hidden",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px", marginBottom: "14px", flexWrap: "wrap" }}>
        <h2 style={{ margin: 0, fontSize: "18px", display: "flex", alignItems: "center", gap: "8px" }}>
          <BookOpen size={20} color="#a78bfa" /> Поток книг
        </h2>

        <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: "1 1 240px", maxWidth: "420px" }}>
          <button
            type="button"
            onClick={() => scrollByStep(-1)}
            style={{ background: "#27272a", color: "#fff", border: "none", borderRadius: "8px", padding: "6px", cursor: "pointer", flexShrink: 0 }}
            title="Назад"
          >
            <ChevronLeft size={18} />
          </button>

          <input
            type="range"
            min={0}
            max={100}
            value={scrollPercent}
            onChange={handleSliderChange}
            aria-label="Ползунок потока книг"
            style={{ flex: 1, cursor: "pointer", accentColor: "#8b5cf6" }}
          />

          <button
            type="button"
            onClick={() => scrollByStep(1)}
            style={{ background: "#27272a", color: "#fff", border: "none", borderRadius: "8px", padding: "6px", cursor: "pointer", flexShrink: 0 }}
            title="Вперёд"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        onScroll={handleTrackScroll}
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "nowrap",
          gap: "16px",
          overflowX: "auto",
          scrollBehavior: "auto",
          paddingBottom: "8px",
          width: "100%",
        }}
      >
        {books.map((book) => (
          <article
            key={book.id}
            onClick={() => onSelectBook && onSelectBook(book)}
            style={{
              flex: "0 0 185px",
              width: "185px",
              minWidth: "185px",
              maxWidth: "185px",
              flexShrink: 0,
              backgroundColor: "#27272a",
              borderRadius: "12px",
              padding: "12px",
              boxSizing: "border-box",
              cursor: "pointer",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              border: "1px solid #3f3f46",
            }}
          >
            <div>
              <div
                style={{
                  height: "190px",
                  borderRadius: "8px",
                  background: book.coverColor,
                  display: "flex",
                  alignItems: "flex-end",
                  padding: "10px",
                  marginBottom: "10px",
                  fontWeight: 700,
                  fontSize: "14px",
                  color: "#fff",
                  textShadow: "0 1px 4px rgba(0,0,0,0.6)",
                }}
              >
                {book.genre}
              </div>
              <h3 style={{ margin: "0 0 4px 0", fontSize: "15px", lineHeight: 1.3, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {book.title}
              </h3>
              <p style={{ margin: "0 0 8px 0", fontSize: "12px", color: "#a1a1aa", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {book.author}
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "12px", color: "#fbbf24" }}>
              <span style={{ display: "flex", alignItems: "center", gap: "4px" }}>
                <Star size={14} fill="#fbbf24" /> {book.rating}
              </span>
              <span style={{ color: "#a78bfa", fontWeight: 600 }}>Читать →</span>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
