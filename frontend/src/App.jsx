import React, { useState } from "react";
import BookStreamCarousel from "./components/BookStreamCarousel";
import ReadingHub from "./components/ReadingHub";

export default function App() {
  const [selectedBook, setSelectedBook] = useState(null);

  return (
    <div style={{ maxWidth: "1100px", width: "100%", minWidth: 0, margin: "0 auto", padding: "24px", boxSizing: "border-box", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ marginBottom: "24px", textAlign: "center" }}>
        <h1 style={{ margin: "0 0 8px 0" }}>📚 Verblume</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Социальная книжная платформа: поток книг, полки, цитаты, стрики и ИИ-компаньон</p>
      </header>

      <main style={{ width: "100%", minWidth: 0 }}>
        <BookStreamCarousel onSelectBook={(book) => setSelectedBook(book)} />

        {selectedBook && (
          <div style={{ padding: "12px 16px", marginBottom: "16px", borderRadius: "12px", backgroundColor: "#ede9fe", color: "#3b0764", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>
              Выбрана книга: <b>{selectedBook.title}</b> ({selectedBook.author}) — {selectedBook.genre}
            </span>
            <button onClick={() => setSelectedBook(null)} style={{ border: "none", background: "transparent", cursor: "pointer", fontWeight: "bold" }}>
              ✕
            </button>
          </div>
        )}

        <ReadingHub userId={1} />
      </main>
    </div>
  );
}
