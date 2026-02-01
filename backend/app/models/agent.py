from sqlalchemy import String, Boolean, Integer, Float
from sqlalchemy.orm import Mapped, mapped_column
from app.core.database import Base


class Agent(Base):
    __tablename__ = "agents"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    name: Mapped[str] = mapped_column(String(100))
    email: Mapped[str] = mapped_column(String(255), unique=True, index=True)
    hashed_password: Mapped[str] = mapped_column(String(255))
    initials: Mapped[str] = mapped_column(String(5))
    color: Mapped[str] = mapped_column(String(20), default="#6366f1")
    role: Mapped[str] = mapped_column(String(20), default="agent")  # admin / supervisor / agent
    is_online: Mapped[bool] = mapped_column(Boolean, default=False)
    is_active: Mapped[bool] = mapped_column(Boolean, default=True)
    shift_start: Mapped[str | None] = mapped_column(String(5), nullable=True)
    shift_end: Mapped[str | None] = mapped_column(String(5), nullable=True)
    avg_response_time: Mapped[float] = mapped_column(Float, default=0)
    total_closed: Mapped[int] = mapped_column(Integer, default=0)
    csat_score: Mapped[float] = mapped_column(Float, default=0)
