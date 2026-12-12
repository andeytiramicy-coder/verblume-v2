import os
import re
import uuid
from fastapi import APIRouter, Depends, UploadFile, File
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Book, Chapter
from services import ask_gigachat

router = APIRouter(prefix="/api", tags=["media-ai"])


class AIReq(BaseModel):
    prompt: str
    context: str = ""


class AssembleSceneReq(BaseModel):
    notes: str
    book_id: int = 0
    book_title: str = ""
    book_desc: str = ""
    style: str = ""


@router.post("/books/upload-media")
async def upload_book_media(cover: UploadFile | None = File(None), video: UploadFile | None = File(None)):
    out = {"cover_url": "", "video_url": ""}
    if cover and cover.filename:
        ext = os.path.splitext(cover.filename)[1] or ".jpg"
        fname = f"cover_{uuid.uuid4().hex[:10]}{ext}"
        with open(os.path.join("media/covers", fname), "wb") as f:
            f.write(await cover.read())
        out["cover_url"] = f"/media/covers/{fname}"
    if video and video.filename:
        ext = os.path.splitext(video.filename)[1] or ".mp4"
        fname = f"video_{uuid.uuid4().hex[:10]}{ext}"
        with open(os.path.join("media/videos", fname), "wb") as f:
            f.write(await video.read())
        out["video_url"] = f"/media/videos/{fname}"
    return out


@router.post("/ai/assist")
async def ai_assist(req: AIReq):
    reply = await ask_gigachat(req.prompt, req.context)
    return {"reply": reply}


@router.post("/ai/assemble-scene")
async def assemble_scene(req: AssembleSceneReq, db: AsyncSession = Depends(get_db)):
    mem = []
    if req.book_id > 0:
        b = await db.get(Book, req.book_id)
        if b:
            mem.append(f"Книга: «{b.title}» ({b.genre}). Аннотация: {b.description}")
        res = await db.execute(select(Chapter).where(Chapter.book_id == req.book_id).order_by(Chapter.chapter_num.desc()).limit(2))
        for ch in reversed(res.scalars().all()):
            clean = re.sub(r"\s+", " ", re.sub(r"<[^>]+>", " ", ch.content_html or "")).strip()
            if clean:
                mem.append(f"Предыдущий текст ({ch.title}): ...{clean[-2000:]}")
    else:
        if req.book_title:
            mem.append(f"Новая книга: «{req.book_title}»")
        if req.book_desc:
            mem.append(f"Задумка: {req.book_desc}")
    if req.style:
        mem.append(f"Стиль: {req.style}")
    prompt = "Преврати черновые заметки автора в связный художественный текст сцены, опираясь на память о книге. Верни только готовый текст без комментариев."
    ctx = f"ПАМЯТЬ:\n{chr(10).join(mem)}\n\nЗАМЕТКИ:\n{req.notes[-3500:]}"
    reply = await ask_gigachat(prompt, ctx)
    return {"text": reply}
