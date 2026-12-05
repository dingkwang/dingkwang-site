import os

# Remove CLAUDECODE from process env so the Claude Agent SDK subprocess
# does not think it is nested inside another Claude Code session.
os.environ.pop("CLAUDECODE", None)

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS
from app.routers import chat

app = FastAPI(title="Dingkang Wang Chatbot API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

app.include_router(chat.router)


@app.get("/health")
async def health_check():
    return {"status": "ok"}


@app.get("/")
async def root():
    return {"message": "Dingkang Wang Chatbot API"}
