import random
import time
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import (
    Book,
    BookBan,
    Channel,
    EmailCode,
    Group,
    GroupMember,
    Notification,
    PostComment,
    Series,
    User,
)

router = APIRouter(prefix="/api", tags=["community"])

class SeriesReq(BaseModel):
    title: str
    author: str
    coauthor: str = ""
    description: str = ""

class GroupReq(BaseModel):
    name: str
    description: str = ""
    creator: str
    color: str = "#d97706"

class GroupSubReq(BaseModel):
    user_name: str

class ChannelReq(BaseModel):
    book_id: int
    name: str
    is_locked: bool = False

class BanReq(BaseModel):
    book_id: int
    user_name: str

class EmailCodeReq(BaseModel):
    email: str

class StatusUpdateReq(BaseModel):
    username: str
    statuses: str = "👤 Читатель"
    bio: str = ""

class PostCommentReq(BaseModel):
    user_name: str
    text: str

@router.get("/series")
async def list_series(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Series).order_by(Series.id.desc()))
    return res.scalars().all()

@router.post("/series")
async def create_series(req: SeriesReq, db: AsyncSession = Depends(get_db)):
    s = Series(**req.model_dump())
    db.add(s)
    await db.commit()
    await db.refresh(s)
    return s

@router.delete("/series/{series_id}")
async def delete_series(series_id: int, db: AsyncSession = Depends(get_db)):
    s = await db.get(Series, series_id)
    if s:
        res = await db.execute(select(Book).where(Book.series_id == series_id))
        for b in res.scalars().all():
            b.series_id = None
            b.series_name = ""
        await db.delete(s)
        await db.commit()
    return {"status": "ok"}

@router.get("/groups")
async def list_groups(db: AsyncSession = Depends(get_db)):
    g_res = await db.execute(select(Group).order_by(Group.id.desc()))
    m_res = await db.execute(select(GroupMember))
    return {"groups": g_res.scalars().all(), "members": m_res.scalars().all()}

@router.post("/groups")
async def create_group(req: GroupReq, db: AsyncSession = Depends(get_db)):
    g = Group(**req.model_dump())
    db.add(g)
    await db.flush()
    db.add(GroupMember(group_id=g.id, user_name=req.creator))
    await db.commit()
    await db.refresh(g)
    return {"status": "ok", "group_id": g.id, "group": g}

@router.post("/groups/{group_id}/subscribe")
async def toggle_group_sub(group_id: int, req: GroupSubReq, db: AsyncSession = Depends(get_db)):
    q = await db.execute(select(GroupMember).where(GroupMember.group_id == group_id, GroupMember.user_name == req.user_name))
    ex = q.scalar_one_or_none()
    if ex:
        await db.delete(ex)
    else:
        db.add(GroupMember(group_id=group_id, user_name=req.user_name))
    await db.commit()
    return {"status": "ok"}

@router.get("/books/{book_id}/channels")
async def get_book_channels(book_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Channel).where(Channel.book_id == book_id).order_by(Channel.id.asc()))
    return res.scalars().all()

@router.post("/channels")
async def create_channel(req: ChannelReq, db: AsyncSession = Depends(get_db)):
    ch = Channel(**req.model_dump())
    db.add(ch)
    await db.commit()
    await db.refresh(ch)
    return ch

@router.post("/channels/{channel_id}/toggle_lock")
async def toggle_channel_lock(channel_id: int, db: AsyncSession = Depends(get_db)):
    ch = await db.get(Channel, channel_id)
    if ch:
        ch.is_locked = not bool(ch.is_locked)
        await db.commit()
    return {"status": "ok"}

@router.post("/ban")
async def toggle_book_ban(req: BanReq, db: AsyncSession = Depends(get_db)):
    q = await db.execute(select(BookBan).where(BookBan.book_id == req.book_id, BookBan.user_name == req.user_name))
    ex = q.scalar_one_or_none()
    if ex:
        await db.delete(ex)
    else:
        db.add(BookBan(book_id=req.book_id, user_name=req.user_name))
    await db.commit()
    return {"status": "ok"}

@router.get("/notifications")
async def list_notifications(user: str = "", db: AsyncSession = Depends(get_db)):
    if not user:
        return {"notifications": [], "unread": 0}
    res = await db.execute(select(Notification).where(Notification.recipient_name == user).order_by(Notification.id.desc()).limit(30))
    items = res.scalars().all()
    return {"notifications": items, "unread": sum(1 for n in items if not n.is_read)}

@router.post("/notifications/read")
async def read_notifications(req: GroupSubReq, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Notification).where(Notification.recipient_name == req.user_name, Notification.is_read == False))
    for n in res.scalars().all():
        n.is_read = True
    await db.commit()
    return {"status": "ok"}

@router.post("/send_verify_code")
async def send_verify_code(req: EmailCodeReq, db: AsyncSession = Depends(get_db)):
    email = req.email.strip().lower()
    if "@" not in email:
        raise HTTPException(status_code=400, detail="Введите корректный Email")
    code = f"{random.randint(100000, 999999)}"
    ex = await db.get(EmailCode, email)
    if ex:
        ex.code = code
        ex.expires_at = time.time() + 600
    else:
        db.add(EmailCode(email=email, code=code, expires_at=time.time() + 600))
    await db.commit()
    return {"status": "ok", "demo_mode": True, "message": f"Код подтверждения: {code}"}

@router.post("/update_statuses")
async def update_statuses(req: StatusUpdateReq, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(User).where(User.username == req.username))
    user = res.scalar_one_or_none()
    if not user:
        raise HTTPException(status_code=404, detail="Пользователь не найден")
    user.statuses = req.statuses
    user.bio = req.bio
    await db.commit()
    return {"status": "ok", "user": {"username": user.username, "email": user.email, "role": user.role, "statuses": user.statuses, "bio": user.bio}}

@router.get("/posts/{post_id}/comments")
async def get_post_comments(post_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(PostComment).where(PostComment.post_id == post_id).order_by(PostComment.id.asc()))
    return {"comments": res.scalars().all()}

@router.post("/posts/{post_id}/comments")
async def add_post_comment(post_id: int, req: PostCommentReq, db: AsyncSession = Depends(get_db)):
    c = PostComment(post_id=post_id, user_name=req.user_name, text=req.text)
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return {"status": "ok", "comment": c}
