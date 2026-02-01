from pydantic import BaseModel, EmailStr


class AgentLogin(BaseModel):
    email: EmailStr
    password: str


class AgentOut(BaseModel):
    id: int
    name: str
    email: str
    initials: str
    color: str
    role: str
    is_online: bool

    model_config = {"from_attributes": True}


class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    agent: AgentOut
