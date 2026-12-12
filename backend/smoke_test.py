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
    print("✅ Все разделы Verblume v2 (Лента, Витрина, Рейтинг, Профиль) проверены успешно!")

if __name__ == "__main__":
    asyncio.run(main())
