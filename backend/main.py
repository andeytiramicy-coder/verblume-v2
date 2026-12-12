import os
import re
from contextlib import asynccontextmanager
from fastapi import FastAPI, Depends, HTTPException, UploadFile, File, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database import Base, AsyncSessionLocal, engine, get_db
from models import User, Book, Chapter, Message
from seed import run_seed
from services import hash_password, verify_password, create_access_token, parse_book_bytes, ask_gigachat
from social_routes import router as social_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs("media/covers", exist_ok=True)
    os.makedirs("media/videos", exist_ok=True)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await run_seed(session)
    yield


app = FastAPI(title="Verblume API v2", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_credentials=True, allow_methods=["*"], allow_headers=["*"])
app.mount("/media", StaticFiles(directory="media"), name="media")
app.include_router(social_router)


class RegisterReq(BaseModel):
    username: str
    email: str
    password: str
    role: str = "reader"


class LoginReq(BaseModel):
    login: str
    password: str


class BookCreateReq(BaseModel):
    title: str
    author: str
    genre: str
    description: str = ""
    teaser: str = ""
    color: str = "#e67700"
    chapter_title: str = "Глава 1"
    chapter_html: str = ""


class ChapterCreateReq(BaseModel):
    title: str
    content_html: str


class AIReq(BaseModel):
    prompt: str
    context: str = ""


@app.post("/api/auth/register")
async def register(req: RegisterReq, db: AsyncSession = Depends(get_db)):
    exists = await db.execute(select(User).where((User.email == req.email.lower()) | (User.username == req.username)))
    if exists.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Пользователь с таким Email или ником уже существует")
    user = User(
        username=req.username.strip(),
        email=req.email.strip().lower(),
        hashed_password=hash_password(req.password),
        role=req.role,
    )
    db.add(user)
    await db.commit()
    token = create_access_token({"sub": user.username, "role": user.role})
    return {"access_token": token, "user": {"username": user.username, "email": user.email, "role": user.role}}


@app.post("/api/auth/login")
async def login(req: LoginReq, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where((User.email == req.login.lower()) | (User.username == req.login)))
    user = res.scalar_one_or_none()
    if not user or not verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    token = create_access_token({"sub": user.username, "role": user.role})
    return {"access_token": token, "user": {"username": user.username, "email": user.email, "role": user.role}}


@app.get("/api/books")
async def list_books(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Book).order_by(Book.id.desc()))
    return res.scalars().all()


@app.post("/api/books")
async def create_book(req: BookCreateReq, db: AsyncSession = Depends(get_db)):
    plain_len = len(re.sub(r"<[^>]+>", "", req.chapter_html).strip())
    book = Book(
        title=req.title,
        author=req.author,
        genre=req.genre,
        description=req.description,
        teaser=req.teaser,
        color=req.color,
        chars_count=plain_len,
    )
    db.add(book)
    await db.flush()
    if plain_len > 0:
        db.add(Chapter(book_id=book.id, chapter_num=1, title=req.chapter_title, content_html=req.chapter_html, chars_count=plain_len))
    await db.commit()
    await db.refresh(book)
    return book


@app.get("/api/books/{book_id}/chapters")
async def get_chapters(book_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Chapter).where(Chapter.book_id == book_id).order_by(Chapter.chapter_num.asc()))
    return res.scalars().all()


@app.post("/api/books/{book_id}/chapters")
async def add_chapter(book_id: int, req: ChapterCreateReq, db: AsyncSession = Depends(get_db)):
    book = await db.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    max_num = await db.scalar(select(func.max(Chapter.chapter_num)).where(Chapter.book_id == book_id))
    plain_len = len(re.sub(r"<[^>]+>", "", req.content_html).strip())
    ch = Chapter(book_id=book_id, chapter_num=(max_num or 0) + 1, title=req.title, content_html=req.content_html, chars_count=plain_len)
    book.chars_count = (book.chars_count or 0) + plain_len
    db.add(ch)
    await db.commit()
    return ch


@app.post("/api/books/import")
async def import_book_file(file: UploadFile = File(...)):
    raw = await file.read()
    try:
        title, chapters = parse_book_bytes(file.filename or "book.txt", raw)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))
    return {"title": title, "chapters": chapters, "total_chars": sum(c["chars_count"] for c in chapters)}


@app.post("/api/ai/assist")
async def ai_assist(req: AIReq):
    reply = await ask_gigachat(req.prompt, req.context)
    return {"reply": reply}


class RoomManager:
    def __init__(self):
        self.rooms: dict[str, list[WebSocket]] = {}

    async def connect(self, room_id: str, ws: WebSocket):
        await ws.accept()
        self.rooms.setdefault(room_id, []).append(ws)

    def disconnect(self, room_id: str, ws: WebSocket):
        if room_id in self.rooms and ws in self.rooms[room_id]:
            self.rooms[room_id].remove(ws)

    async def broadcast(self, room_id: str, payload: dict):
        for ws in list(self.rooms.get(room_id, [])):
            await ws.send_json(payload)


manager = RoomManager()


@app.get("/api/chat/{room_id}/history")
async def chat_history(room_id: str, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Message).where(Message.room_id == room_id).order_by(Message.id.asc()).limit(100))
    return res.scalars().all()


@app.websocket("/ws/chat/{room_id}")
async def ws_chat(ws: WebSocket, room_id: str, db: AsyncSession = Depends(get_db)):
    await manager.connect(room_id, ws)
    try:
        while True:
            data = await ws.receive_json()
            if data.get("reaction"):
                await manager.broadcast(room_id, {"sender": data.get("sender", "Гость"), "reaction": data["reaction"]})
                continue
            msg = Message(room_id=room_id, sender=data.get("sender", "Гость"), text=data.get("text", ""), is_author=bool(data.get("is_author", False)))
            db.add(msg)
            await db.commit()
            await manager.broadcast(room_id, {"id": msg.id, "sender": msg.sender, "text": msg.text, "is_author": msg.is_author})
    except WebSocketDisconnect:
        manager.disconnect(room_id, ws)
