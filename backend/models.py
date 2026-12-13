from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, Boolean, Float, ForeignKey, DateTime
from database import Base

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(64), unique=True, index=True, nullable=False)
    email = Column(String(120), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    role = Column(String(20), default="reader")
    statuses = Column(String(255), default="👤 Читатель")
    bio = Column(Text, default="")
    avatar_url = Column(String(255), default="")
    warnings = Column(Integer, default=0)
    is_banned = Column(Boolean, default=False)
    ban_reason = Column(String(255), default="")
    created_at = Column(DateTime, default=datetime.utcnow)

class Series(Base):
    __tablename__ = "series"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    author = Column(String(64), index=True, nullable=False)
    coauthor = Column(String(64), default="")
    description = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

class Book(Base):
    __tablename__ = "books"
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), index=True, nullable=False)
    author = Column(String(64), index=True, nullable=False)
    coauthor = Column(String(64), default="")
    genre = Column(String(120), nullable=False)
    series_id = Column(Integer, ForeignKey("series.id", ondelete="SET NULL"), nullable=True)
    series_name = Column(String(200), default="")
    series_num = Column(Integer, default=1)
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

class Channel(Base):
    __tablename__ = "channels"
    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False, index=True)
    name = Column(String(120), nullable=False)
    is_locked = Column(Boolean, default=False)

class BookBan(Base):
    __tablename__ = "book_bans"
    id = Column(Integer, primary_key=True, index=True)
    book_id = Column(Integer, ForeignKey("books.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(64), nullable=False)

class Message(Base):
    __tablename__ = "messages"
    id = Column(Integer, primary_key=True, index=True)
    room_id = Column(String(100), index=True, nullable=False)
    sender = Column(String(64), nullable=False)
    text = Column(Text, nullable=False)
    is_author = Column(Boolean, default=False)
    attached_book_id = Column(Integer, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Group(Base):
    __tablename__ = "groups"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(140), nullable=False)
    description = Column(Text, default="")
    creator = Column(String(64), nullable=False)
    color = Column(String(20), default="#d97706")
    created_at = Column(DateTime, default=datetime.utcnow)

class GroupMember(Base):
    __tablename__ = "group_members"
    id = Column(Integer, primary_key=True, index=True)
    group_id = Column(Integer, ForeignKey("groups.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(64), nullable=False)

class Post(Base):
    __tablename__ = "posts"
    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String(64), nullable=False)
    user_role = Column(String(32), default="Читатель")
    book_id = Column(Integer, ForeignKey("books.id", ondelete="SET NULL"), nullable=True)
    group_id = Column(Integer, ForeignKey("groups.id", ondelete="SET NULL"), nullable=True)
    content = Column(Text, nullable=False)
    likes_count = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

class PostComment(Base):
    __tablename__ = "post_comments"
    id = Column(Integer, primary_key=True, index=True)
    post_id = Column(Integer, ForeignKey("posts.id", ondelete="CASCADE"), nullable=False, index=True)
    user_name = Column(String(64), nullable=False)
    text = Column(Text, nullable=False)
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
    comment_type = Column(String(16), default="book")
    comment_id = Column(Integer, index=True, nullable=False)
    user_name = Column(String(64), nullable=False)
    emoji = Column(String(16), nullable=False)

class UserLike(Base):
    __tablename__ = "user_likes"
    id = Column(Integer, primary_key=True, index=True)
    user_name = Column(String(64), index=True, nullable=False)
    item_type = Column(String(16), nullable=False)
    item_id = Column(Integer, nullable=False)

class Subscription(Base):
    __tablename__ = "subscriptions"
    id = Column(Integer, primary_key=True, index=True)
    subscriber_name = Column(String(64), nullable=False, index=True)
    author_name = Column(String(64), nullable=False, index=True)
    created_at = Column(DateTime, default=datetime.utcnow)

class Notification(Base):
    __tablename__ = "notifications"
    id = Column(Integer, primary_key=True, index=True)
    recipient_name = Column(String(64), index=True, nullable=False)
    actor_name = Column(String(64), nullable=False)
    text = Column(String(255), nullable=False)
    link_type = Column(String(32), default="")
    link_id = Column(String(64), default="")
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

class EmailCode(Base):
    __tablename__ = "email_codes"
    email = Column(String(120), primary_key=True)
    code = Column(String(16), nullable=False)
    expires_at = Column(Float, nullable=False)
