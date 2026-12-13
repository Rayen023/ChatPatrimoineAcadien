"""FastAPI routes for ChatPatrimoineAcadien."""

import uuid
from typing import Any, Literal

from fastapi import APIRouter, Request
from fastapi.responses import StreamingResponse
from langchain_core.messages import AIMessage, HumanMessage
from pydantic import BaseModel, Field

from backend.core.config import get_env_bool
from backend.core.sse import TurnRegistry, stream_sse_response
from backend.domain.agent import (
    get_compiled_graph,
    stream_mock_events,
    stream_patrimoine_events,
)
from backend.domain.examples import get_examples_payload

router = APIRouter(prefix="/api")
turn_registry = TurnRegistry()


class HistoryMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(min_length=1, max_length=50000)


class ChatRequest(BaseModel):
    turn_id: str = Field(min_length=1, max_length=128)
    message: str = Field(min_length=1, max_length=10000)
    conversation_id: str | None = Field(default=None, max_length=128)
    history: list[HistoryMessage] = Field(default_factory=list, max_length=200)


@router.get("/examples")
async def examples_endpoint(lang: Literal["fr", "en"] = "fr") -> dict[str, Any]:
    return get_examples_payload(lang)


@router.post("/chat")
async def chat_endpoint(payload: ChatRequest, request: Request) -> StreamingResponse:
    conversation_id = (payload.conversation_id or "").strip() or str(uuid.uuid4())

    lc_messages = [
        *(
            HumanMessage(content=m.content)
            if m.role == "user"
            else AIMessage(content=m.content)
            for m in payload.history
        ),
        HumanMessage(content=payload.message),
    ]

    def _producer():
        if get_env_bool("CHAT_MOCK_AGENT"):
            return stream_mock_events(
                message=payload.message,
                turn_id=payload.turn_id,
                conversation_id=conversation_id,
                is_disconnected=request.is_disconnected,
            )
        return stream_patrimoine_events(
            graph=get_compiled_graph(),
            lc_messages=lc_messages,
            turn_id=payload.turn_id,
            conversation_id=conversation_id,
            is_disconnected=request.is_disconnected,
        )

    return stream_sse_response(payload.turn_id, turn_registry, _producer)
