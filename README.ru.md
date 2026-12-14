# 📚 Verblume — Книжная социальная PWA-платформа

[![Python](https://shields.io)](https://python.org)
[![React](https://shields.io)](https://react.dev)
[![Docker](https://shields.io)](https://docker.com)
[![PWA](https://shields.io)](https://github.com)
[![License](https://shields.io)](LICENSE)

[🇬🇧 English version (README.md)](README.md)

**Verblume** — это современная социальная прогрессивная веб-платформа (PWA) для читателей, авторов и книжных сообществ. Сервис объединяет цифровую библиотеку и социальную сеть с вертикальными **книжными шортсами**, **прямыми эфирами**, **мессенджером в реальном времени** и встроенным **ИИ-ассистентом**.

---

## ✨ Ключевые возможности

- **📱 Книжные шортсы и медиалента (`media_ai_routes.py`):** вертикальные короткие видео-обзоры, буктрейлеры, цитаты и рекомендации, подобранные по интересам читателя.
- **🎙️ Прямые эфиры и литературные комнаты:** онлайн-встречи с авторами, совместные чтения и трансляции книжных клубов.
- **💬 Социальная сеть и мессенджер (`social_routes.py`, `community_routes.py`):** личные чаты, читательские клубы, обсуждения книг, рецензии, рейтинги и лента активности друзей.
- **🤖 ИИ-ассистент (`media_ai_routes.py`, `services.py`):** умный подбор книг по настроению и запросу, пересказ сюжета и персонажей, помощь в выборе следующего произведения.
- **📲 Progressive Web App (PWA):** установка на смартфон или ПК как нативного приложения, адаптивный интерфейс и быстрая работа.

---

## 🛠️ Стек технологий

### Backend
- **Фреймворк:** Python / FastAPI (`backend/main.py`)
- **База данных и модели:** SQLAlchemy / реляционная БД (`backend/database.py`, `backend/models.py`)
- **Модули API:** Сообщества (`community_routes.py`), Соцсеть и мессенджер (`social_routes.py`), Медиа и ИИ (`media_ai_routes.py`)
- **Тестирование и сидинг:** Smoke-тесты API (`smoke_test.py`) и наполнение каталога (`seed.py`)

### Frontend
- **Ядро:** React + Vite (`frontend/`)
- **Иконки и запросы:** Lucide Icons (`lucide-react`), Axios (`axios`)
- **Сборка и линтинг:** Rolldown / Vite, Oxlint (`.oxlintrc.json`)

### Инфраструктура
- **Контейнеризация:** Docker и Docker Compose (`docker-compose.yml`)

---

## 🚀 Быстрый старт

### Вариант 1: Запуск через Docker Compose (рекомендуется)
1. Клонируйте репозиторий:
   git clone https://github.com
   cd Verblume
2. Запустите контейнеры:
   docker-compose up --build -d
3. Откройте приложение в браузере по адресу `http://localhost:3000` (документация API: `http://localhost:8000/docs`).

### Вариант 2: Локальный запуск вручную

#### Backend
1. Перейдите в `backend/`, создайте виртуальное окружение и установите зависимости:
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
2. Заполните базу начальными данными и запустите сервер:
   python seed.py
   uvicorn main:app --reload --port 8000

#### Frontend
1. Перейдите в `frontend/` и установите пакеты:
   cd frontend
   npm install
2. Запустите сервер разработки:
   npm run dev

---

## 📄 Лицензия

Распространяется под лицензией **MIT License**. Подробнее см. в файле [LICENSE](LICENSE).
