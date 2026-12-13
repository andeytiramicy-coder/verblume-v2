import json
import os
import re
import ssl
import urllib.parse
import urllib.request
import uuid
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File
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


class CoverGenReq(BaseModel):
    title: str = ""
    genre: str = ""
    prompt: str = ""


class MascotChatReq(BaseModel):
    question: str
    mode: str = "general"
    editor_text: str = ""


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


async def _run_assemble(req: AssembleSceneReq, db: AsyncSession) -> dict:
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
    return {"status": "ok", "text": reply}


@router.post("/ai/assemble-scene")
@router.post("/ai_assemble_scene")
async def assemble_scene(req: AssembleSceneReq, db: AsyncSession = Depends(get_db)):
    return await _run_assemble(req, db)


@router.post("/generate_cover")
async def generate_cover(req: CoverGenReq):
    raw_key = os.getenv("GIGACHAT_AUTH_KEY", "").strip()
    auth_key = raw_key[6:].strip() if raw_key.lower().startswith("basic ") else raw_key
    if not auth_key:
        raise HTTPException(status_code=400, detail="Не задан ключ GIGACHAT_AUTH_KEY")
    desc = req.prompt.strip() or f"Книжная обложка для книги «{req.title or 'Без названия'}» в жанре {req.genre or 'фэнтези'}, без текста и букв"
    full_prompt = f"Нарисуй вертикальную иллюстрацию для обложки книги (строго без надписей и букв): {desc}"
    try:
        ctx = ssl._create_unverified_context()
        scope = os.getenv("GIGACHAT_SCOPE", "GIGACHAT_API_PERS").strip()
        oauth_req = urllib.request.Request(
            "https://" + "ngw.devices.sberbank.ru:9443/api/v2/oauth",
            data=urllib.parse.urlencode({"scope": scope}).encode("utf-8"),
            headers={"Content-Type": "application/x-www-form-urlencoded", "Accept": "application/json", "RqUID": str(uuid.uuid4()), "Authorization": f"Basic {auth_key}"},
        )
        with urllib.request.urlopen(oauth_req, context=ctx, timeout=15) as r:
            token = json.loads(r.read().decode("utf-8"))["access_token"]
        payload = json.dumps({"model": os.getenv("GIGACHAT_MODEL", "GigaChat"), "messages": [{"role": "user", "content": full_prompt}], "function_call": "auto"}).encode("utf-8")
        chat_req = urllib.request.Request(
            "https://" + "gigachat.devices.sberbank.ru/api/v1/chat/completions",
            data=payload,
            headers={"Content-Type": "application/json", "Accept": "application/json", "Authorization": f"Bearer {token}"},
        )
        with urllib.request.urlopen(chat_req, context=ctx, timeout=45) as resp:
            content = json.loads(resp.read().decode("utf-8"))["choices"][0]["message"]["content"]
        match = re.search(r'<img[^>]+src=["\']([^"\']+)["\']', content)
        if not match:
            raise HTTPException(status_code=400, detail="Нейросеть не вернула изображение")
        img_req = urllib.request.Request(f"https://sberbank.ru{match.group(1)}/content", headers={"Accept": "image/jpg", "Authorization": f"Bearer {token}"})
        os.makedirs("media/covers", exist_ok=True)
        fname = f"cover_{uuid.uuid4().hex[:10]}.jpg"
        with urllib.request.urlopen(img_req, context=ctx, timeout=30) as ir, open(os.path.join("media/covers", fname), "wb") as f:
            f.write(ir.read())
        return {"status": "ok", "cover_url": f"/media/covers/{fname}"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Ошибка генерации обложки: {e}")


@router.post("/mascot_chat")
async def mascot_chat(req: MascotChatReq, db: AsyncSession = Depends(get_db)):
    if req.mode == "studio":
        sys_p = "Ты — котик Блум, литературный ИИ-соавтор на платформе Verblume. Помогай писать и редактировать книгу, выдавай готовый текст без лишних вступлений."
        ctx = f"Текст главы:\n{req.editor_text[-3500:]}" if req.editor_text else ""
    else:
        res = await db.execute(select(Book).order_by(Book.id.desc()).limit(15))
        catalog = "\n".join(f"- «{b.title}» ({b.author}, {b.genre})" for b in res.scalars().all()) or "Каталог пуст."
        sys_p = f"Ты — дружелюбный 2.5D-котик Блум, гид по книжной соцсети Verblume. Отвечай тепло и кратко (2-4 предложения) с лёгкими кошачьими интонациями.\nКниги на сайте:\n{catalog}"
        ctx = ""
    reply = await ask_gigachat(f"{sys_p}\n\nЗапрос: {req.question}", ctx)
    return {"status": "ok", "reply": reply, "is_studio": req.mode == "studio"}
