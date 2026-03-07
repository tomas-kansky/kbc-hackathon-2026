from pydantic import BaseModel
from typing import Optional, List

# --- Chat Models ---

class MessageRole(BaseModel):
    role: str # "user" or "assistant"
    content: str
    
class ChatRequest(BaseModel):
    message: str
    history: List[MessageRole] = []
    model: Optional[str] = None

class ActionPayload(BaseModel):
    type: str # e.g. "PDF_LINK", "TAX_ADVICE", "NONE"
    data: Optional[dict] = None

class ChatResponse(BaseModel):
    reply: str
    action: Optional[ActionPayload] = None
