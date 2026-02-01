from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, update
from sqlalchemy.orm import selectinload
from app.core.database import get_db
from app.models.agent import Agent
from app.models.conversation import Conversation, Message
from app.schemas.conversation import ConversationOut, SendMessageIn, MessageOut
from app.api.deps import get_current_agent
from app.services.websocket import manager

router = APIRouter(prefix="/conversations", tags=["conversations"])


@router.get("/", response_model=list[ConversationOut])
async def list_conversations(
    db: AsyncSession = Depends(get_db),
    agent: Agent = Depends(get_current_agent),
):
    result = await db.execute(
        select(Conversation)
        .options(selectinload(Conversation.client), selectinload(Conversation.messages))
        .where(Conversation.status != "deleted")
        .order_by(Conversation.updated_at.desc())
    )
    return result.scalars().all()


@router.get("/{conv_id}", response_model=ConversationOut)
async def get_conversation(
    conv_id: int,
    db: AsyncSession = Depends(get_db),
    agent: Agent = Depends(get_current_agent),
):
    result = await db.execute(
        select(Conversation)
        .options(selectinload(Conversation.client), selectinload(Conversation.messages))
        .where(Conversation.id == conv_id)
    )
    conv = result.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.execute(update(Conversation).where(Conversation.id == conv_id).values(unread_count=0))
    await db.commit()
    return conv


@router.post("/{conv_id}/messages", response_model=MessageOut)
async def send_message(
    conv_id: int,
    data: SendMessageIn,
    db: AsyncSession = Depends(get_db),
    agent: Agent = Depends(get_current_agent),
):
    conv = await db.get(Conversation, conv_id)
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")

    msg = Message(
        conversation_id=conv_id,
        sender="agent",
        agent_id=agent.id,
        content=data.content,
        is_internal=data.is_internal,
        delivery_status="sent",
    )
    db.add(msg)

    if not data.is_internal:
        conv.status = "active"
        if not conv.assigned_agent_id:
            conv.assigned_agent_id = agent.id
        # Send to Telegram
        from app.models.client import Client as ClientModel
        client = await db.get(ClientModel, conv.client_id)
        if client and conv.platform == "telegram":
            from app.services.telegram import send_telegram_message
            await send_telegram_message(client.platform_id, data.content)

    await db.commit()
    await db.refresh(msg)

    # Broadcast full message via WebSocket
    await manager.broadcast({
        "type": "new_message",
        "message": {
            "id": msg.id,
            "conversation_id": conv_id,
            "sender": msg.sender,
            "agent_id": msg.agent_id,
            "content": msg.content,
            "is_internal": msg.is_internal,
            "is_edited": msg.is_edited,
            "is_pinned": msg.is_pinned,
            "delivery_status": msg.delivery_status,
            "created_at": msg.created_at.isoformat(),
        }
    })

    return msg


@router.patch("/{conv_id}/status")
async def change_status(
    conv_id: int,
    status: str,
    db: AsyncSession = Depends(get_db),
    agent: Agent = Depends(get_current_agent),
):
    from datetime import datetime
    values = {"status": status}
    if status == "closed":
        values["closed_at"] = datetime.now()
    await db.execute(update(Conversation).where(Conversation.id == conv_id).values(**values))
    await db.commit()
    await manager.broadcast({"type": "status_change", "conversation_id": conv_id, "status": status})
    return {"ok": True}


@router.patch("/{conv_id}/assign")
async def assign_agent(
    conv_id: int,
    agent_id: int,
    db: AsyncSession = Depends(get_db),
    agent: Agent = Depends(get_current_agent),
):
    await db.execute(update(Conversation).where(Conversation.id == conv_id).values(assigned_agent_id=agent_id))
    await db.commit()
    await manager.broadcast({"type": "assign", "conversation_id": conv_id, "agent_id": agent_id})
    return {"ok": True}
