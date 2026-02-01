from pydantic import BaseModel
from datetime import datetime


class MessageOut(BaseModel):
    id: int
    sender: str
    agent_id: int | None
    content: str
    is_internal: bool
    is_edited: bool
    is_pinned: bool
    delivery_status: str
    created_at: datetime

    model_config = {"from_attributes": True}


class ClientOut(BaseModel):
    id: int
    name: str
    username: str | None
    platform: str
    platform_id: str
    country: str | None
    account_type: str | None
    funnel_stage: str
    is_vip: bool

    model_config = {"from_attributes": True}


class ConversationOut(BaseModel):
    id: int
    client: ClientOut
    assigned_agent_id: int | None
    platform: str
    status: str
    priority: str
    unread_count: int
    tags: list[str]
    is_pinned: bool
    is_starred: bool
    is_locked: bool
    sla_deadline: datetime | None = None
    closed_at: datetime | None = None
    created_at: datetime
    updated_at: datetime
    messages: list[MessageOut] = []

    model_config = {"from_attributes": True}


class SendMessageIn(BaseModel):
    content: str
    is_internal: bool = False
