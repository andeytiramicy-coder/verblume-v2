from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select, func
from sqlalchemy.ext.asyncio import AsyncSession

from database import get_db
from models import User, Book, Post, BookComment, CommentReaction, Subscription

router = APIRouter(prefix="/api", tags=["social"])

class SubscribeReq(BaseModel):
    subscriber_name: str
    author_name: str

class ProfileUpdateReq(BaseModel):
    bio: str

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

@router.post("/posts/{post_id}/like")
async def like_post(post_id: int, db: AsyncSession = Depends(get_db)):
    post = await db.get(Post, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Пост не найден")
    post.likes_count = (post.likes_count or 0) + 1
    await db.commit()
    return {"likes_count": post.likes_count}

@router.post("/subscribe")
async def toggle_subscribe(req: SubscribeReq, db: AsyncSession = Depends(get_db)):
    if req.subscriber_name == req.author_name:
        raise HTTPException(status_code=400, detail="Нельзя подписаться на себя")
    q = await db.execute(
        select(Subscription).where(
            Subscription.subscriber_name == req.subscriber_name,
            Subscription.author_name == req.author_name,
        )
    )
    sub = q.scalar_one_or_none()
    if sub:
        await db.delete(sub)
        subscribed = False
    else:
        db.add(Subscription(subscriber_name=req.subscriber_name, author_name=req.author_name))
        subscribed = True
    await db.commit()
    total = await db.scalar(select(func.count(Subscription.id)).where(Subscription.author_name == req.author_name))
    return {"subscribed": subscribed, "followers_count": total or 0}

@router.get("/profile/{username}")
async def get_profile(username: str, viewer: str = "", db: AsyncSession = Depends(get_db)):
    u_res = await db.execute(select(User).where(User.username == username))
    user = u_res.scalar_one_or_none()
    books_res = await db.execute(select(Book).where(Book.author == username).order_by(Book.id.desc()))
    books = books_res.scalars().all()
    posts_res = await db.execute(select(Post).where(Post.user_name == username).order_by(Post.id.desc()))
    posts = posts_res.scalars().all()
    followers = await db.scalar(select(func.count(Subscription.id)).where(Subscription.author_name == username))
    following = await db.scalar(select(func.count(Subscription.id)).where(Subscription.subscriber_name == username))
    is_sub = False
    if viewer and viewer != username:
        chk = await db.execute(select(Subscription).where(Subscription.subscriber_name == viewer, Subscription.author_name == username))
        is_sub = chk.scalar_one_or_none() is not None
    return {
        "username": username,
        "role": user.role if user else "Автор",
        "bio": getattr(user, "bio", "") or "Автор и читатель платформы Verblume v2",
        "followers_count": followers or 0,
        "following_count": following or 0,
        "is_subscribed": is_sub,
        "total_likes": sum((b.likes_count or 0) for b in books),
        "books": books,
        "posts": posts,
    }

@router.get("/authors/ranking")
async def authors_ranking(db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Book))
    stats: dict[str, dict] = {}
    for b in res.scalars().all():
        item = stats.setdefault(b.author, {"author": b.author, "books_count": 0, "likes": 0, "chars": 0})
        item["books_count"] += 1
        item["likes"] += b.likes_count or 0
        item["chars"] += b.chars_count or 0
    return sorted(stats.values(), key=lambda x: (x["likes"], x["chars"]), reverse=True)[:10]

@router.get("/health")
async def social_health(db: AsyncSession = Depends(get_db)):
    books_count = await db.scalar(select(func.count(Book.id)))
    posts_count = await db.scalar(select(func.count(Post.id)))
    return {"status": "ok", "books": books_count or 0, "posts": posts_count or 0}

@router.put("/profile/{username}")
async def update_profile(username: str, req: ProfileUpdateReq, db: AsyncSession = Depends(get_db)):
    u_res = await db.execute(select(User).where(User.username == username))
    user = u_res.scalar_one_or_none()
    if user and hasattr(user, "bio"):
        user.bio = req.bio.strip()
        await db.commit()
    return {"username": username, "bio": req.bio.strip(), "status": "ok"}
