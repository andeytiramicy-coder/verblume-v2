# 📚 Verblume — Social Book & Media PWA Platform

[![Python](https://shields.io)](https://python.org)
[![React](https://shields.io)](https://react.dev)
[![Docker](https://shields.io)](https://docker.com)
[![PWA](https://shields.io)](https://github.com)
[![License](https://shields.io)](LICENSE)

[🇷🇺 Русская версия (README.ru.md)](README.ru.md)

**Verblume** is a next-generation social Progressive Web App (PWA) for readers, writers, and book communities. It combines a digital library and social networking with vertical **Book Shorts**, **live audio/video streams**, a **real-time messenger**, and an integrated **AI Literary Assistant**.

---

## ✨ Key Features

- **📱 Book Shorts & Media Feed (`media_ai_routes.py`):** Vertical short-form book trailers, reviews, quotes, and literary clips tailored to reader interests.
- **🎙️ Live Streams & Literary Rooms:** Real-time author Q&As, reading sessions, and book club broadcasts.
- **💬 Social Network & Messenger (`social_routes.py`, `community_routes.py`):** Direct messaging, reader clubs, book discussions, reviews, ratings, and personalized activity feeds.
- **🤖 AI Literary Assistant (`media_ai_routes.py`, `services.py`):** Smart book recommendations, plot/character summaries, mood-based discovery, and reading companions.
- **📲 Progressive Web App (PWA):** Installable across mobile and desktop devices with responsive UI, fast client-side routing, and offline-ready caching.

---

## 🛠️ Tech Stack

### Backend
- **Framework:** Python / FastAPI (`backend/main.py`)
- **Database & ORM:** SQLAlchemy / Relational DB (`backend/database.py`, `backend/models.py`)
- **API Modules:** Community (`community_routes.py`), Social & Messenger (`social_routes.py`), Media & AI (`media_ai_routes.py`)
- **Testing & Seeding:** Automated smoke tests (`smoke_test.py`) and initial catalog seeding (`seed.py`)

### Frontend
- **Core:** React + Vite + Modern JavaScript/TypeScript (`frontend/`)
- **Icons & HTTP:** Lucide Icons (`lucide-react`), Axios (`axios`)
- **Tooling:** Oxlint (`.oxlintrc.json`), Rolldown / Vite bundler

### Infrastructure
- **Containerization:** Docker & Docker Compose (`docker-compose.yml`)

---

## 🚀 Quick Start

### Option 1: Run with Docker Compose (Recommended)
1. Clone the repository:
   git clone https://github.com
   cd Verblume
2. Start all services:
   docker-compose up --build -d
3. Open the app in your browser at `http://localhost:3000` (API docs at `http://localhost:8000/docs`).

### Option 2: Manual Local Setup

#### Backend
1. Navigate to `backend/`, create a virtual environment, and install dependencies:
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
2. Seed initial data and start the server:
   python seed.py
   uvicorn main:app --reload --port 8000

#### Frontend
1. Navigate to `frontend/` and install packages:
   cd frontend
   npm install
2. Start the Vite dev server:
   npm run dev

---

## 📄 License

Distributed under the **MIT License**. See [LICENSE](LICENSE) for details.
