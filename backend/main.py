import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

try:
    from database import engine, Base
    from social_routes import router as social_router
    from community_routes import router as community_router
    from media_ai_routes import router as media_ai_router
    from reading_features import router as reading_router
except ImportError:
    from backend.database import engine, Base
    from backend.social_routes import router as social_router
    from backend.community_routes import router as community_router
    from backend.media_ai_routes import router as media_ai_router
    from backend.reading_features import router as reading_router

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Verblume API",
    description="Social Book & Media PWA Platform",
    version="2.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(social_router)
app.include_router(community_router)
app.include_router(media_ai_router)
app.include_router(reading_router)

@app.get("/")
def root():
    return {"app": "Verblume", "status": "ok"}

@app.get("/health")
def health():
    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    port = int(os.getenv("PORT", 8000))
    uvicorn.run("main:app", host="0.0.0.0", port=port, reload=True)
