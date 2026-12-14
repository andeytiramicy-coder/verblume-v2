import React from "react";
import ReadingHub from "./components/ReadingHub";

export default function App() {
  return (
    <div style={{ maxWidth: "960px", margin: "0 auto", padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <header style={{ marginBottom: "24px", textAlign: "center" }}>
        <h1 style={{ margin: "0 0 8px 0" }}>📚 Verblume</h1>
        <p style={{ margin: 0, opacity: 0.8 }}>Социальная книжная платформа: полки, цитаты, стрики и ИИ-компаньон</p>
      </header>
      <main>
        <ReadingHub userId={1} />
      </main>
    </div>
  );
}
