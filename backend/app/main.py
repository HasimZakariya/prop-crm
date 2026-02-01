from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base, AsyncSessionLocal
from app.api.routes import auth, conversations, websocket
from app.services.telegram import tg_client, init_telegram
from app.services.websocket import manager


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Создать таблицы при старте
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

    # Запустить Telegram клиент
    import os
    session_file = "prop_crm_session.session"
    if os.path.exists(session_file):
        init_telegram(AsyncSessionLocal, manager)
        try:
            await tg_client.start(phone=settings.TG_PHONE)
            me = await tg_client.get_me()
            print(f"✅ Telegram client started as @{me.username}", flush=True)
        except Exception as e:
            print(f"⚠️  Telegram start failed: {e}", flush=True)
    else:
        print("⚠️  Telegram not started — run login_telegram.py first", flush=True)

    yield

    if tg_client.is_connected():
        await tg_client.disconnect()
        print("🛑 Telegram client stopped")


app = FastAPI(title="Prop CRM API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api")
app.include_router(conversations.router, prefix="/api")
app.include_router(websocket.router)


@app.get("/api/health")
async def health():
    return {"status": "ok"}
