from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import Book, Post, BookComment, CommentReaction

router = APIRouter(prefix="/api", tags=["social"])

class PostCreateReq(BaseModel):
    user_name: str
    user_role: str = "Читатель"
    book_id: int | None = None
    content: str

class CommentCreateReq(BaseModel):
    user_name: str
    text: str

class ReactionReq(BaseModel):
    user_name: str
    emoji: str

@router.get("/posts")
async def list_posts(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Post).order_by(Post.id.desc()))
    return res.scalars().all()

@router.post("/posts")
async def create_post(req: PostCreateReq, db: AsyncSession = Depends(get_db)):
    post = Post(**req.model_dump())
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return post

@router.post("/books/{book_id}/like")
async def like_book(book_id: int, db: AsyncSession = Depends(get_db)):
    book = await db.get(Book, book_id)
    if not book:
        raise HTTPException(status_code=404, detail="Книга не найдена")
    book.likes_count = (book.likes_count or 0) + 1
    await db.commit()
    return {"likes_count": book.likes_count}

@router.get("/books/{book_id}/comments")
async def get_book_comments(book_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(BookComment).where(BookComment.book_id == book_id).order_by(BookComment.id.desc()))
    comments = res.scalars().all()
    out = []
    for c in comments:
        r_res = await db.execute(select(CommentReaction).where(CommentReaction.comment_id == c.id))
        grouped: dict[str, int] = {}
        for r in r_res.scalars().all():
            grouped[r.emoji] = grouped.get(r.emoji, 0) + 1
        out.append({
            "id": c.id,
            "user_name": c.user_name,
            "text": c.text,
            "created_at": c.created_at.strftime("%d.%m %H:%M") if c.created_at else "",
            "reactions": [{"emoji": k, "count": v} for k, v in grouped.items()],
        })
    return out

@router.post("/books/{book_id}/comments")
async def add_book_comment(book_id: int, req: CommentCreateReq, db: AsyncSession = Depends(get_db)):
    c = BookComment(book_id=book_id, user_name=req.user_name, text=req.text)
    db.add(c)
    await db.commit()
    await db.refresh(c)
    return {"id": c.id, "user_name": c.user_name, "text": c.text, "reactions": []}

@router.post("/comments/{comment_id}/react")
async def react_comment(comment_id: int, req: ReactionReq, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(
        select(CommentReaction).where(
            CommentReaction.comment_id == comment_id,
            CommentReaction.user_name == req.user_name,
            CommentReaction.emoji == req.emoji,
        )
    )
    row = existing.scalar_one_or_none()
    if row:
        await db.delete(row)
    else:
        db.add(CommentReaction(comment_id=comment_id, user_name=req.user_name, emoji=req.emoji))
    await db.commit()
    return {"status": "ok"}
