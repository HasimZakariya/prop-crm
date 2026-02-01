from telethon import TelegramClient, events
from app.core.config import settings

tg_client = TelegramClient(
    "prop_crm_session",
    settings.TG_API_ID,
    settings.TG_API_HASH,
)

# Будет установлен при старте приложения
_db_session_factory = None
_ws_manager = None


def init_telegram(session_factory, ws_manager):
    global _db_session_factory, _ws_manager
    _db_session_factory = session_factory
    _ws_manager = ws_manager
    _register_handlers()


def _register_handlers():
    @tg_client.on(events.NewMessage(incoming=True, func=lambda e: e.is_private))
    async def on_incoming_message(event):
        """Входящее сообщение от клиента в Telegram."""
        from app.models.client import Client as ClientModel
        from app.models.conversation import Conversation, Message
        from sqlalchemy import select

        sender = await event.get_sender()
        platform_id = str(sender.id)
        name = f"{sender.first_name or ''} {sender.last_name or ''}".strip() or sender.username or platform_id
        text = event.raw_text or "[медиа]"

        async with _db_session_factory() as db:
            # Найти или создать клиента
            result = await db.execute(
                select(ClientModel).where(
                    ClientModel.platform == "telegram",
                    ClientModel.platform_id == platform_id,
                )
            )
            client_obj = result.scalar_one_or_none()

            if not client_obj:
                client_obj = ClientModel(
                    name=name,
                    username=f"@{sender.username}" if sender.username else None,
                    platform="telegram",
                    platform_id=platform_id,
                    phone=getattr(sender, "phone", None),
                )
                db.add(client_obj)
                await db.flush()

            # Найти открытый диалог или создать новый
            result = await db.execute(
                select(Conversation).where(
                    Conversation.client_id == client_obj.id,
                    Conversation.status != "closed",
                )
            )
            conv = result.scalar_one_or_none()

            if not conv:
                conv = Conversation(
                    client_id=client_obj.id,
                    platform="telegram",
                    status="new",
                )
                db.add(conv)
                await db.flush()

            msg = Message(
                conversation_id=conv.id,
                platform_message_id=str(event.id),
                sender="client",
                content=text,
                delivery_status="delivered",
            )
            db.add(msg)
            conv.unread_count = (conv.unread_count or 0) + 1
            await db.commit()

            # Уведомить фронтенд через WebSocket
            if _ws_manager:
                await _ws_manager.broadcast({
                    "type": "new_message",
                    "message": {
                        "id": msg.id,
                        "conversation_id": conv.id,
                        "sender": "client",
                        "agent_id": None,
                        "content": text,
                        "is_internal": False,
                        "is_edited": False,
                        "is_pinned": False,
                        "delivery_status": "delivered",
                        "created_at": msg.created_at.isoformat() if msg.created_at else None,
                    }
                })


async def send_telegram_message(platform_id: str, text: str) -> bool:
    """Отправить сообщение клиенту в Telegram."""
    try:
        await tg_client.send_message(int(platform_id), text)
        return True
    except Exception as e:
        print(f"Telegram send error: {e}")
        return False
