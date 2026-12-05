import json
import logging
from typing import AsyncGenerator

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field

from claude_agent_sdk import (
    ClaudeSDKClient,
    ClaudeAgentOptions,
    AssistantMessage,
    ResultMessage,
    TextBlock,
)
from app.agent.system_prompt import get_system_prompt
from app.agent.tools import info_tools_server
from app.config import MAX_MESSAGE_LENGTH, MODEL_NAME
from app.middleware.rate_limit import rate_limit_dependency

logger = logging.getLogger(__name__)

router = APIRouter()

GENERIC_ERROR = "Sorry, something went wrong while generating a response. Please try again."


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=MAX_MESSAGE_LENGTH)
    session_id: str | None = Field(default=None, max_length=100)


def _sse(payload: dict) -> bytes:
    return f"data: {json.dumps(payload)}\n\n".encode()


async def _stream_agent(message: str) -> AsyncGenerator[bytes, None]:
    """Stream SSE events from the Claude Agent SDK.

    Uses explicit connect()/disconnect() rather than async-with to avoid
    event-loop conflicts when running inside uvicorn.
    """
    options = ClaudeAgentOptions(
        system_prompt=get_system_prompt(),
        max_turns=3,
        mcp_servers={"info": info_tools_server},
        allowed_tools=[
            "mcp__info__get_github_repos",
            "mcp__info__get_project_details",
            "mcp__info__get_resume",
        ],
        permission_mode="bypassPermissions",
        model=MODEL_NAME,
    )

    client = ClaudeSDKClient(options=options)

    try:
        await client.connect()
        await client.query(message)

        async for msg in client.receive_response():
            if isinstance(msg, AssistantMessage):
                # The CLI reports failures (auth, rate limits, API errors) as an
                # assistant message whose text is the raw error; don't show it.
                if getattr(msg, "error", None):
                    logger.error("Agent error message: %s", msg.error)
                    yield _sse({"type": "error", "content": GENERIC_ERROR})
                    break
                for block in msg.content:
                    if isinstance(block, TextBlock):
                        yield _sse({"type": "text", "content": block.text})
            elif isinstance(msg, ResultMessage):
                if msg.is_error:
                    logger.error("Agent returned an error: %s", msg.result)
                    yield _sse({"type": "error", "content": GENERIC_ERROR})
                break

    except Exception:
        logger.exception("Error in agent")
        yield _sse({"type": "error", "content": GENERIC_ERROR})

    finally:
        try:
            await client.disconnect()
        except Exception:
            pass

    yield _sse({"type": "done"})


@router.post("/api/chat")
async def chat(
    request: ChatRequest,
    _rate_limit: None = Depends(rate_limit_dependency),
):
    """Stream a chat response as Server-Sent Events."""
    return StreamingResponse(
        _stream_agent(request.message),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )
