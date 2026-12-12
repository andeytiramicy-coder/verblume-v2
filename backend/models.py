from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, ForeignKey, DateTime
from database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="reader")
    bio = Column(Text, default="")
    avatar_url = Column(String(255), default="")
    created_at = Column(DateTime, default=datetime.utcnow)


class Book(Base):
    __tablename__ = "books"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True, nullable=False)
    author = Column(String(64), index=True, nullable=False)
    genre = Column(String(120), nullable=False)
    description = Column(Text, default="")
    teaser = Column(Text, default="")
    cover_url = Column(String(255), default="")
    video_url = Column(String(255), default="")
    color = Column(String(20), default="#e67700")
    chars_count = Column(Integer, default=0)
    likes_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class Chapter(Base):
    __tablename__ = "chapters"

    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False, index=True)
    chapter_num = Column(Integer, default=1)
    title = Column(String(200), nullable=False)
    content_html = Column(Text, nullable=False)
    chars_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String(100), index=True, nullable=False)
    sender = Column(String(64), nullable=False)
    text = Column(Text, nullable=False)
    is_author = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class Post(Base):
    __tablename__ = "posts"

    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String(64), nullable=False)
    user_role = Column(String(32), default="Читатель")
    book_id = Column(Integer, ForeignKey("books.id", ondelete="SET NULL"), nullable=True)
    content = Column(Text, nullable=False)
    likes_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

class BookComment(Base):
    __tablename__ = "book_comments"

    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(64), nullable=False)
    text = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class CommentReaction(Base):
    __tablename__ = "comment_reactions"

    id = Column(Integer, primary_key=True, index=True)
    comment_id = Column(Integer, ForeignKey("book_comments.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(64), nullable=False)
    emoji = Column(String(16), nullable=False)

class Subscription(Base):
    __tablename__ = "subscriptions"

    id = Column(Integer, primary_key=True, index=True)
    subscriber_name = Column(String(64), nullable=False, index=True)
    author_name = Column(String(64), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)
