🇬🇧 **English** | 🇷🇺 [Русская версия](README.ru.md)

# 📚 Verblume v2 — Fullstack Social Reading & AI Assistant PWA

![Python](https://shields.io)
![FastAPI](https://shields.io)
![TypeScript](https://shields.io)
![SQLite](https://shields.io)
![PWA](https://shields.io)

A modern Fullstack web platform and Progressive Web App (PWA) with offline support built for publishing and reading books, watching short-form literary feeds, real-time messaging, and interacting with an embedded AI assistant.

---

### ✨ Key Features

* **📖 Interactive E-Book Reader & Parser:**
  * Automated chapter parsing and formatting for `.fb2` and `.docx` manuscripts.
  * Persistent reading progress, bookmarks, typography customization, and offline caching via Service Workers.
* **🎬 Book Shorts & Discovery Feed:**
  * Vertical short-form feed featuring book teasers, highlights, and instant transitions to full chapters.
* **💬 Real-Time Messenger & Community (`social_routes.py` + `community_routes.py`):**
  * Direct messaging, chapter discussions, author profiles, and reader communities.
* **🤖 Embedded AI Assistant (`media_ai_routes.py`):**
  * Interactive onboarding guide, synopsis drafting, creative brainstorming, and reader Q&A powered by LLM APIs.

---

### ⚡ Quick Start

1. **Clone the repository and create a virtual environment:**
   git clone https://github.com
   cd verblume-v2
   python -m venv .venv
   .venv\Scripts\activate

2. **Install dependencies and run the backend:**
   pip install fastapi uvicorn python-docx beautifulsoup4 lxml requests
   uvicorn backend.main:app --reload

3. **Open the web app:**
   http://127.0.0.1:8000

---

### 👤 Author

* **Developer:** Ivan ([https://github.com](https://github.com))
* **Telegram:** [@aoriastra](https://t.me)
