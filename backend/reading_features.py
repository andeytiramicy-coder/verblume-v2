from datetime import datetime, date
from typing import List, Optional, Dict, Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

router = APIRouter(prefix="/api/reading", tags=["Reading Tracker & Gamification"])


class ShelfUpdateRequest(BaseModel):
    user_id: int
    book_id: int
    status: str = Field(..., pattern="^(reading|planned|completed|dropped)$")
    current_page: int = Field(default=0, ge=0)
    total_pages: int = Field(default=100, gt=0)


class QuoteCardRequest(BaseModel):
    user_id: int
    book_title: str
    author: str
    quote_text: str = Field(..., min_length=3, max_length=600)
    theme: str = Field(default="sepia", pattern="^(light|dark|sepia|midnight)$")


class BuddyCommentRequest(BaseModel):
    user_id: int
    book_id: int
    chapter: int = Field(..., ge=1)
    text: str = Field(..., min_length=1, max_length=1000)


class AIHelperRequest(BaseModel):
    mode: str = Field(..., pattern="^(vibe_match|no_spoiler_recap|book_quiz)$")
    book_title: Optional[str] = None
    up_to_chapter: Optional[int] = Field(default=None, ge=1)
    vibe_prompt: Optional[str] = None


_USER_SHELVES: Dict[int, Dict[int, Dict[str, Any]]] = {}
_USER_STREAKS: Dict[int, Dict[str, Any]] = {}
_QUOTE_CARDS: List[Dict[str, Any]] = []
_BUDDY_COMMENTS: List[Dict[str, Any]] = []


def _update_streak_and_badges(user_id: int, pages_delta: int) -> Dict[str, Any]:
    today_str = date.today().isoformat()
    stats = _USER_STREAKS.setdefault(
        user_id,
        {
            "streak_days": 0,
            "last_read_date": None,
            "total_pages_read": 0,
            "books_completed": 0,
            "badges": [],
        },
    )

    if stats["last_read_date"] != today_str:
        stats["streak_days"] += 1
        stats["last_read_date"] = today_str

    if pages_delta > 0:
        stats["total_pages_read"] += pages_delta

    badges = set(stats["badges"])
    if stats["streak_days"] >= 3:
        badges.add("🔥 3 дня подряд")
    if stats["streak_days"] >= 7:
        badges.add("⚡ Книжный марафонец (7 дней)")
    if stats["total_pages_read"] >= 100:
        badges.add("📖 Сотня страниц")
    if stats["books_completed"] >= 1:
        badges.add("🏆 Первая прочитанная книга")
    if datetime.now().hour >= 23 or datetime.now().hour <= 4:
        badges.add("🦉 Ночной читатель")

    stats["badges"] = sorted(badges)
    return stats


@router.post("/shelf")
def update_reading_shelf(payload: ShelfUpdateRequest) -> Dict[str, Any]:
    user_shelf = _USER_SHELVES.setdefault(payload.user_id, {})
    prev_entry = user_shelf.get(payload.book_id)
    prev_pages = prev_entry["current_page"] if prev_entry else 0
    pages_delta = max(0, payload.current_page - prev_pages)

    progress_pct = min(100.0, round((payload.current_page / payload.total_pages) * 100, 1))
    if payload.status == "completed":
        progress_pct = 100.0

    entry = {
        "book_id": payload.book_id,
        "status": payload.status,
        "current_page": payload.current_page,
        "total_pages": payload.total_pages,
        "progress_percent": progress_pct,
        "updated_at": datetime.utcnow().isoformat(),
    }
    user_shelf[payload.book_id] = entry

    stats = _update_streak_and_badges(payload.user_id, pages_delta)
    if payload.status == "completed" and (not prev_entry or prev_entry["status"] != "completed"):
        stats["books_completed"] += 1
        stats = _update_streak_and_badges(payload.user_id, 0)

    return {"shelf_item": entry, "gamification": stats}


@router.get("/shelf/{user_id}")
def get_user_reading_profile(user_id: int) -> Dict[str, Any]:
    shelves = list(_USER_SHELVES.get(user_id, {}).values())
    stats = _USER_STREAKS.get(
        user_id,
        {
            "streak_days": 0,
            "last_read_date": None,
            "total_pages_read": 0,
            "books_completed": 0,
            "badges": [],
        },
    )
    return {"user_id": user_id, "shelves": shelves, "gamification": stats}

@router.post("/quotes")
def create_quote_card(payload: QuoteCardRequest) -> Dict[str, Any]:
    card = {
        "id": len(_QUOTE_CARDS) + 1,
        "user_id": payload.user_id,
        "book_title": payload.book_title,
        "author": payload.author,
        "quote_text": payload.quote_text,
        "theme": payload.theme,
        "created_at": datetime.utcnow().isoformat(),
    }
    _QUOTE_CARDS.insert(0, card)
    return {"status": "created", "card": card}


@router.get("/quotes")
def list_quote_cards(limit: int = 20) -> Dict[str, Any]:
    return {"items": _QUOTE_CARDS[:limit]}


@router.post("/buddy-reads")
def add_buddy_comment(payload: BuddyCommentRequest) -> Dict[str, Any]:
    comment = {
        "id": len(_BUDDY_COMMENTS) + 1,
        "user_id": payload.user_id,
        "book_id": payload.book_id,
        "chapter": payload.chapter,
        "text": payload.text,
        "created_at": datetime.utcnow().isoformat(),
    }
    _BUDDY_COMMENTS.append(comment)
    return {"status": "posted", "comment": comment}


@router.get("/buddy-reads/{book_id}")
def get_buddy_comments(book_id: int, max_chapter: Optional[int] = None) -> Dict[str, Any]:
    filtered = [
        c for c in _BUDDY_COMMENTS
        if c["book_id"] == book_id and (max_chapter is None or c["chapter"] <= max_chapter)
    ]
    return {"book_id": book_id, "max_chapter_filter": max_chapter, "comments": filtered}


@router.post("/ai-companion")
def run_ai_companion(payload: AIHelperRequest) -> Dict[str, Any]:
    if payload.mode == "vibe_match":
        prompt = payload.vibe_prompt or "атмосферное фэнтези с тайнами"
        return {
            "mode": "vibe_match",
            "query": prompt,
            "recommendations": [
                {"title": "Тень ветра", "author": "Карлос Руис Сафон", "match": "96%"},
                {"title": "Ночной цирк", "author": "Эрин Моргенштерн", "match": "92%"},
                {"title": "Пиранези", "author": "Сюзанна Кларк", "match": "89%"},
            ],
        }
    if payload.mode == "no_spoiler_recap":
        if not payload.book_title:
            raise HTTPException(status_code=400, detail="book_title is required")
        chapter = payload.up_to_chapter or 1
        return {
            "mode": "no_spoiler_recap",
            "book_title": payload.book_title,
            "safe_up_to_chapter": chapter,
            "recap": f"Краткое содержание книги «{payload.book_title}» строго до главы {chapter} без спойлеров дальнейшего сюжета.",
        }
    return {
        "mode": "book_quiz",
        "book_title": payload.book_title or "Выбранная книга",
        "questions": [
            {
                "q": "Какой главный мотив движет протагонистом в первой части?",
                "options": ["Поиск истины", "Месть", "Спасение города"],
                "answer_index": 0,
            }
        ],
    }
