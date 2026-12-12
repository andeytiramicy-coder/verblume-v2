import asyncio
from httpx import ASGITransport, AsyncClient
from database import Base, AsyncSessionLocal, engine
from main import app
from seed import run_seed

async def main() -> None:
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with AsyncSessionLocal() as session:
        await run_seed(session)

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        for url in ["/api/health", "/api/books", "/api/posts", "/api/authors/ranking"]:
            r = await client.get(url)
            assert r.status_code == 200, f"{url} -> {r.status_code}"
        p = await client.get("/api/profile/Алексей Ветров")
        assert p.status_code == 200
        upd = await client.put("/api/profile/Алексей Ветров", json={"bio": "Тестовое описание"})
        assert upd.status_code == 200
        ch = await client.get("/api/books/1/chapters")
        assert ch.status_code == 200
        cm = await client.get("/api/books/1/comments")
        assert cm.status_code == 200
        chat = await client.get("/api/chat/general/history")
        assert chat.status_code == 200
    print("✅ Smoke-тест пройден: все разделы Verblume v2 (Лента, Витрина, Главы, Отзывы, Чаты, Рейтинг, Профиль) работают исправно!")

if __name__ == "__main__":
    asyncio.run(main())
