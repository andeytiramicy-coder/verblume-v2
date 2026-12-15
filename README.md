

https://github.com/user-attachments/assets/6f5c03f8-8de2-4716-8ae9-f3d62bd29e81

# Verblume v2 — Literary Publishing Platform & Social Reader

![TypeScript](https://img.shields.io/badge/verblume-v2-active-2EA043)
![Python Async API](https://img.shields.io/badge/verblume-v2-active-2EA043)
![Architecture](https://img.shields.io/badge/verblume-v2-active-2EA043)
![Status](https://img.shields.io/badge/verblume-v2-active-2EA043)

> **Modern full-stack literary publishing ecosystem and social reading platform.** Built with a strongly typed **TypeScript** frontend and an asynchronous **Python** REST/WebSocket backend, enabling authors to serialize manuscripts, readers to annotate chapters in real time, and communities to curate serialized fiction and poetry.

---

## Key Features

- **Distraction-Free Studio & Chapter Editor:** Rich-text and Markdown manuscript authoring workspace with autosave drafts, chapter versioning, word-count telemetry, and scheduled publishing pipelines.
- **Immersive Social Reader Experience:** Customizable typography (serif/sans fonts, line spacing, sepia/dark themes), persistent reading progress sync across devices, and inline paragraph-level reactions and discussions.
- **Asynchronous Python API Core:** Non-blocking I/O backend architecture handling concurrent feed pagination, full-text discovery queries, JWT authentication with refresh rotation, and background notification workers.
- **Social Graph & Curated Reading Lists:** Author subscriptions, reader bookshelves (`Reading`, `Completed`, `Favorites`), tag/genre taxonomy filtering, and algorithmic trending/discovery shelves.
- **Moderation, Visibility & Access Controls:** Granular work visibility states (`Draft`, `Unlisted`, `Subscribers-Only`, `Published`), content warnings, rate-limited commenting, and automated spam filtering.
- **End-to-End Type Safety:** Shared domain contracts between TypeScript client DTOs and Python Pydantic schemas ensuring predictable payload validation and zero-drift API evolution.

---

## Architecture

| Layer / Tier | Stack & Modules | Core Responsibilities |
| :--- | :--- | :--- |
| **Client Presentation UI** | TypeScript, React / Next.js / Vite | Renders reader views, studio editor, user profiles, bookshelves, and responsive dark/sepia themes. |
| **Client State & API SDK** | TypeScript Typed Fetch / Query Cache | Manages optimistic UI updates, token refresh interceptors, debounced autosave, and local reading offsets. |
| **API Gateway & Routing** | Python Async Web Framework (FastAPI / aiohttp) | Exposes versioned REST endpoints (`/api/v1/...`), OpenAPI docs, CORS policies, and request rate limiting. |
| **Auth & Security Layer** | JWT (Access + Refresh), Password Hashing | Handles user registration, session validation, role-based permissions, and author ownership guards. |
| **Domain & Publishing Service** | Async Python Service Layer | Orchestrates book/chapter lifecycle, slug generation, reading time estimation, and feed ranking. |
| **Persistence & Search** | Async ORM / SQLite / PostgreSQL | Stores relational entities (users, works, chapters, comments, bookmarks) with indexed full-text search. |
| **Media & Asset Storage** | Local / S3-Compatible Object Storage | Processes and serves book cover artwork, author avatars, and exported EPUB/Markdown bundles. |

---

## API & Data Model

### Core Domain Entities

- **User / Author:** `id`, `username`, `display_name`, `bio`, `avatar_url`, `role`, `created_at`
- **Work (Book / Anthology):** `id`, `author_id`, `title`, `slug`, `synopsis`, `cover_url`, `status`, `tags[]`, `stats`
- **Chapter:** `id`, `work_id`, `chapter_number`, `title`, `content_md`, `word_count`, `published_at`
- **Interaction & Social:** `Bookmark` (reading position), `Reaction` (likes/inline notes), `Comment` (threaded), `Follow`

### Representative REST Endpoints

| Method | Endpoint | Auth | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/v1/auth/login` | Public | Authenticates credentials and issues access/refresh token pair. |
| `GET` | `/api/v1/works` | Public | Lists published works with cursor/page pagination, tag filters, and sorting. |
| `POST` | `/api/v1/works` | Author | Creates a new literary work container with metadata and cover reference. |
| `GET` | `/api/v1/works/{slug}/chapters/{num}` | Public / Guarded | Fetches rendered chapter payload alongside next/previous navigation links. |
| `PUT` | `/api/v1/chapters/{id}` | Author | Updates chapter draft content, recalculates word count, or toggles publication. |
| `POST` | `/api/v1/chapters/{id}/comments` | Authenticated | Appends a chapter-level or paragraph-anchored reader comment. |
| `PATCH` | `/api/v1/library/progress` | Authenticated | Persists reader scroll/paragraph progress for cross-device resume. |

---

## Quick Start

### 1. Backend Setup (Async Python API)

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup (TypeScript Client)

```bash
cd frontend
npm install
npm run dev
```

### 3. Environment Variables

Configure `.env` files in both `backend/` and `frontend/` before launching:

```ini
# backend/.env
DATABASE_URL=sqlite+aiosqlite:///./verblume.db
JWT_SECRET_KEY=change_me_in_production
CORS_ORIGINS=http://localhost:3000,http://localhost:5173

# frontend/.env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

---

## Project Structure

```text
verblume-v2/
├── .backups/
│   ├── achievements100.ts.171124.bak
│   ├── achievements100.ts.171215.bak
│   ├── App.jsx.125559.bak
│   ├── App.tsx.113406.bak
│   ├── App.tsx.124519.bak
│   ├── App.tsx.125042.bak
│   ├── App.tsx.125739.bak
│   ├── App.tsx.131535.bak
│   ├── App.tsx.131655.bak
│   ├── App.tsx.132337.bak
│   ├── App.tsx.143816.bak
│   ├── App.tsx.144211.bak
│   ├── App.tsx.145325.bak
│   ├── AppSidebar.tsx.125710.bak
│   ├── AppSidebar.tsx.131431.bak
│   ├── AppSidebar.tsx.132139.bak
│   ├── AppSidebar.tsx.144023.bak
│   ├── AppSidebar.tsx.144224.bak
│   ├── AppSidebar.tsx.144235.bak
│   ├── AppSidebar.tsx.183337.bak
│   ├── AppSidebar.tsx.184634.bak
│   ├── AuthorStudio.tsx.112604.bak
│   ├── AuthorStudio.tsx.124045.bak
│   ├── AuthorStudio.tsx.145350.bak
│   ├── AuthorStudio.tsx.183252.bak
│   ├── AuthorStudio.tsx.184702.bak
│   ├── BloomMascot.tsx.112704.bak
│   ├── BloomMascot.tsx.113509.bak
│   ├── BloomMascot.tsx.121806.bak
│   ├── BloomMascot.tsx.170432.bak
│   ├── BloomMascot.tsx.170453.bak
│   ├── BloomMascot.tsx.184032.bak
│   ├── BookStreamCarousel.jsx.125815.bak
│   ├── ClubChat.tsx.112925.bak
│   ├── ClubChat.tsx.135741.bak
│   ├── FeedBookShelves.tsx.144324.bak
│   ├── FeedBookShelves.tsx.170920.bak
│   ├── FeedBookShelves.tsx.170945.bak
│   ├── FeedView.tsx.113128.bak
│   ├── FeedView.tsx.114140.bak
│   ├── FeedView.tsx.124734.bak
│   ├── FeedView.tsx.132252.bak
│   ├── FeedView.tsx.184058.bak
│   ├── index.css.125607.bak
│   ├── index.css.143759.bak
│   ├── index.css.145313.bak
│   ├── index.html.125935.bak
│   ├── index.html.143631.bak
│   ├── index.html.163251.bak
│   ├── LibraryHubView.tsx.184733.bak
│   ├── main.py.110536.bak
│   ├── main.py.110643.bak
│   ├── main.py.114905.bak
│   ├── main.py.114920.bak
│   ├── main.py.125926.bak
│   ├── main.py.131107.bak
│   ├── main.py.131122.bak
│   ├── main.py.134523.bak
│   ├── main.py.134914.bak
│   ├── main.py.151120.bak
│   ├── main.py.163518.bak
│   ├── main.tsx.123252.bak
│   ├── manifest.json.125055.bak
│   ├── media_ai_routes.py.110704.bak
│   ├── models.py.110603.bak
│   ├── ProfileBadges.tsx.171241.bak
│   ├── ProfileView.tsx.123536.bak
│   ├── ProfileView.tsx.125452.bak
│   ├── ProfileView.tsx.144134.bak
│   ├── ProfileView.tsx.151041.bak
│   ├── README.md.112215.bak
│   ├── README.md.113039.bak
│   ├── README.md.205400.bak
│   ├── README.md.210607.bak
│   ├── README.ru.md.113048.bak
│   ├── RightDrawerSidebar.tsx.144311.bak
│   ├── RightDrawerSidebar.tsx.183404.bak
│   ├── SettingsGeneralPane.tsx.130930.bak
│   ├── SettingsGeneralPane.tsx.130939.bak
│   ├── SettingsGeneralPane.tsx.131002.bak
│   ├── SettingsGeneralPane.tsx.170514.bak
│   ├── SettingsGeneralPane.tsx.170600.bak
│   ├── SettingsProfileTab.tsx.170326.bak
│   ├── SettingsView.tsx.131606.bak
│   ├── SettingsView.tsx.172156.bak
│   ├── SettingsView.tsx.172226.bak
│   ├── ShortsLive.tsx.112818.bak
│   ├── ShortsLive.tsx.113625.bak
│   ├── ShortsLive.tsx.115619.bak
│   ├── ShortsLive.tsx.135711.bak
│   ├── ShortsLive.tsx.170711.bak
│   ├── ShowcaseReader.tsx.113030.bak
│   ├── ShowcaseReader.tsx.125358.bak
│   ├── ShowcaseReader.tsx.131214.bak
│   ├── ShowcaseReader.tsx.135640.bak
│   ├── ShowcaseReader.tsx.145416.bak
│   ├── smoke_test.py.143947.bak
│   ├── smoke_test.py.144020.bak
│   ├── smoke_test.py.144249.bak
│   ├── social_routes.py.143704.bak
│   ├── social_routes.py.143850.bak
│   ├── social_routes.py.144056.bak
│   ├── themeEngine.ts.123342.bak
│   ├── ThemeSettingsModal.tsx.124933.bak
│   ├── useVerblume.ts.123318.bak
│   ├── useVerblume.ts.132415.bak
│   ├── useVerblume.ts.135611.bak
│   ├── useVerblume.ts.171405.bak
│   ├── useVerblume.ts.171800.bak
│   ├── useVerblume.ts.171827.bak
│   ├── useVerblume.ts.171856.bak
│   ├── useVerblume.ts.171953.bak
│   └── vite.config.ts.125617.bak
├── backend/
│   ├── media/
│   │   ├── covers/
│   │   └── videos/
│   ├── community_routes.py
│   ├── database.py
│   ├── main.py
│   ├── media_ai_routes.py
│   ├── models.py
│   ├── requirements.txt
│   ├── seed.py
│   ├── services.py
│   ├── smoke_test.py
│   ├── social_routes.py
│   └── verblume.db
├── frontend/
│   ├── public/
│   │   ├── favicon.svg
│   │   ├── icons.svg
│   │   ├── manifest.json
│   │   └── sw.js
│   ├── src/
│   │   ├── assets/
│   │   │   ├── hero.png
│   │   │   ├── react.svg
│   │   │   └── vite.svg
│   │   ├── components/
│   │   │   ├── AppSidebar.tsx
│   │   │   ├── AuthModal.tsx
│   │   │   ├── AuthorStudio.tsx
│   │   │   ├── BloomCatSvg.tsx
│   │   │   ├── BloomMascot.tsx
│   │   │   ├── BloomPanels.tsx
│   │   │   ├── BloomTourOverlay.tsx
│   │   │   ├── BookComments.tsx
│   │   │   ├── BookShowcaseGrid.tsx
│   │   │   ├── ClubChat.tsx
│   │   │   ├── FeedBookShelves.tsx
│   │   │   ├── FeedPostCard.tsx
│   │   │   ├── FeedSidebar.tsx
│   │   │   ├── FeedView.tsx
│   │   │   ├── LibraryHubView.tsx
│   │   │   ├── LiveStreamPanel.tsx
│   │   │   ├── MoreManageBooks.tsx
│   │   │   ├── MoreStudioHub.tsx
│   │   │   ├── ProfileBadges.tsx
│   │   │   ├── ProfileView.tsx
│   │   │   ├── ReaderTocBar.tsx
│   │   │   ├── RightDrawerSidebar.tsx
│   │   │   ├── SettingsGeneralPane.tsx
│   │   │   ├── SettingsProfileTab.tsx
│   │   │   ├── SettingsSecurityTab.tsx
│   │   │   ├── SettingsView.tsx
│   │   │   ├── ShortsLive.tsx
│   │   │   ├── ShowcaseReader.tsx
│   │   │   ├── StudioCoverBox.tsx
│   │   │   ├── StudioEditorPane.tsx
│   │   │   └── ThemeSettingsModal.tsx
│   │   ├── data/
│   │   │   ├── achievements100.ts
│   │   │   ├── bloomTours.ts
│   │   │   ├── genresCatalog.ts
│   │   │   └── genresTree.ts
│   │   ├── App.css
│   │   ├── App.tsx
│   │   ├── index.css
│   │   ├── main.tsx
│   │   ├── offlineSync.ts
│   │   ├── themeEngine.ts
│   │   ├── types.ts
│   │   └── useVerblume.ts
│   ├── .gitignore
│   ├── .oxlintrc.json
│   ├── index.html
│   ├── nginx.conf
│   ├── package-lock.json
│   ├── package.json
│   ├── README.md
│   ├── tsconfig.app.json
│   ├── tsconfig.json
│   ├── tsconfig.node.json
│   └── vite.config.ts
├── .gitignore
├── docker-compose.yml
├── main.py
├── PROJECT_CONTEXT.txt
├── README.md
├── README.ru.md
├── run.log
├── studio_spec.md
└── tasks.txt
```

---

## Development Notes

- **Async Database Discipline:** All database queries and external I/O inside the Python backend must remain non-blocking (`async`/`await`) to prevent event-loop stalls during concurrent chapter reads.
- **Typography & Accessibility:** Reader themes preserve WCAG AA contrast ratios across Light, Sepia, and Dark modes while respecting user font-size overrides.
