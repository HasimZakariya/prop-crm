from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import verify_password, create_access_token
from app.models.agent import Agent
from app.schemas.agent import AgentLogin, AgentOut, TokenOut
from app.api.deps import get_current_agent

router = APIRouter(prefix="/auth", tags=["auth"])


@router.post("/login", response_model=TokenOut)
async def login(data: AgentLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Agent).where(Agent.email == data.email))
    agent = result.scalar_one_or_none()
    if not agent or not verify_password(data.password, agent.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token({"sub": str(agent.id)})
    return TokenOut(access_token=token, agent=AgentOut.model_validate(agent))


@router.get("/me", response_model=AgentOut)
async def me(agent: Agent = Depends(get_current_agent)):
    return AgentOut.model_validate(agent)


@router.post("/logout")
async def logout(agent: Agent = Depends(get_current_agent)):
    return {"ok": True}
